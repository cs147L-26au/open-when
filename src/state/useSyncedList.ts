// Keeps one of your lists (letters you sent, collections, drafts) in a Supabase table.
// Reads: when you sign in (and on reload), your rows replace the list.
// Writes: whenever the list changes, new or edited items are upserted and removed ones deleted.
// A failed write (say the network drops) stays pending and is retried, so nothing is lost.
// Items are compared by reference, which works because every context update is immutable.
// Row-level security means these queries only ever see and touch the signed-in person's rows.
import { Dispatch, SetStateAction, useCallback, useEffect, useRef, useState } from "react";

import { supabase } from "@/lib/supabase";

export type SyncStatus = "offline" | "loading" | "synced" | "error";

type Item = { id: string };
type RowData = Record<string, unknown> & { id: string };

type Options<T extends Item> = {
  table: "letters" | "collections" | "drafts";
  /** The column holding the signed-in person's id: who sent it, or whose draft it is. */
  ownerColumn: "sender" | "owner";
  userId: string | null;
  list: T[];
  setList: Dispatch<SetStateAction<T[]>>;
  /** The row to save for an item (may upload its photo or voice first). */
  toRow: (item: T) => Promise<RowData>;
  /** Items from saved rows (may sign media links). */
  fromRows: (rows: Record<string, unknown>[]) => Promise<T[]>;
  columns: string;
  sortKey?: (item: T) => number;
};

export function useSyncedList<T extends Item>(o: Options<T>): { status: SyncStatus; reload: () => Promise<void> } {
  const { table, ownerColumn, userId, list, setList } = o;
  const [status, setStatus] = useState<SyncStatus>(supabase ? "loading" : "offline");
  // What the database holds, as far as we know. An item whose entry differs from the list still needs saving.
  const synced = useRef<Map<string, T> | null>(null);
  const listRef = useRef(list);
  listRef.current = list;
  const [retry, setRetry] = useState(0);
  const failures = useRef(0);
  const opts = useRef(o);
  opts.current = o;

  const reload = useCallback(async () => {
    if (!supabase || !userId) return;
    const { data, error } = await supabase.from(table).select(opts.current.columns).eq(ownerColumn, userId);
    if (error) {
      console.warn(`[supabase] load ${table}:`, error.message);
      setStatus("error");
      return;
    }
    const items = await opts.current.fromRows((data ?? []) as unknown as Record<string, unknown>[]);
    // Keep local changes that haven't reached the database yet; they're saved right after.
    const known = synced.current;
    const saved = new Set(items.map((i) => i.id));
    const unsaved = known ? listRef.current.filter((i) => known.get(i.id) !== i && !saved.has(i.id)) : [];
    synced.current = new Map(items.map((i) => [i.id, i]));
    const all = [...unsaved, ...items];
    const sortKey = opts.current.sortKey;
    if (sortKey) all.sort((a, b) => sortKey(b) - sortKey(a));
    setList(all);
    setStatus(unsaved.length ? "loading" : "synced");
  }, [table, ownerColumn, userId, setList]);

  // Load when someone signs in; clear when they sign out.
  useEffect(() => {
    synced.current = null;
    setList([]);
    if (!userId) return;
    setStatus("loading");
    reload();
  }, [userId, reload, setList]);

  // Save whatever changed since the last sync.
  useEffect(() => {
    const prev = synced.current;
    if (!supabase || !userId || !prev) return;
    const next = new Map(list.map((i) => [i.id, i]));
    const upserts = list.filter((i) => prev.get(i.id) !== i);
    const deletes = [...prev.keys()].filter((id) => !next.has(id));
    synced.current = next;
    if (upserts.length === 0 && deletes.length === 0) return;

    (async () => {
      try {
        const rows = await Promise.all(upserts.map((i) => opts.current.toRow(i)));
        const results = await Promise.all([
          rows.length
            ? supabase.from(table).upsert(rows.map((r) => ({ ...r, [ownerColumn]: userId, updated_at: new Date().toISOString() })))
            : null,
          deletes.length ? supabase.from(table).delete().eq(ownerColumn, userId).in("id", deletes) : null,
        ]);
        const failed = results.find((r) => r?.error);
        if (failed?.error) throw new Error(failed.error.message);
        failures.current = 0;
        setStatus("synced");
      } catch (e) {
        console.warn(`[supabase] save ${table}:`, e instanceof Error ? e.message : e);
        setStatus("error");
        // Mark these as unsaved again (unless they changed meanwhile) and try again shortly.
        const known = synced.current;
        if (!known) return; // signed out since
        for (const i of upserts) if (known.get(i.id) === i) known.delete(i.id);
        for (const id of deletes) if (!known.has(id) && prev.has(id)) known.set(id, prev.get(id)!);
        const wait = Math.min(30_000, 2_000 * 2 ** failures.current++);
        setTimeout(() => setRetry((n) => n + 1), wait);
      }
    })();
  }, [table, ownerColumn, userId, list, retry]);

  return { status, reload };
}
