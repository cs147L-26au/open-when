// Keeps a list of items in Supabase (table `items`, one row per item, data stored as JSON).
// Reads: on start, the saved items replace the demo data (the first run saves the demo data).
// Writes: whenever the list changes, new or edited items are upserted and removed ones deleted.
// Items are compared by reference, which works because every context update is immutable.
import { Dispatch, SetStateAction, useEffect, useRef, useState } from "react";

import { OWNER, supabase } from "@/lib/supabase";

export type SyncStatus = "offline" | "loading" | "synced" | "error";

type Item = { id: string };

export function useSyncedList<T extends Item>(
  kind: string,
  list: T[],
  setList: Dispatch<SetStateAction<T[]>>,
  sortKey?: (item: T) => number,
): SyncStatus {
  const [status, setStatus] = useState<SyncStatus>(supabase ? "loading" : "offline");
  const synced = useRef<Map<string, T> | null>(null);

  // Read once on start.
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    (async () => {
      const { data, error } = await supabase.from("items").select("id, data").eq("owner", OWNER).eq("kind", kind);
      if (!active) return;
      if (error) {
        console.warn(`[supabase] load ${kind}:`, error.message);
        setStatus("error");
        return;
      }
      if (data.length === 0) {
        // First run: start from the demo data and save it (the write effect below does that).
        synced.current = new Map();
        setList((prev) => [...prev]);
      } else {
        const items = data.map((row) => row.data as T);
        if (sortKey) items.sort((a, b) => sortKey(b) - sortKey(a));
        synced.current = new Map(items.map((i) => [i.id, i]));
        setList(items);
      }
      setStatus("synced");
    })();
    return () => {
      active = false;
    };
  }, [kind]); // eslint-disable-line react-hooks/exhaustive-deps

  // Write whatever changed since the last sync.
  useEffect(() => {
    const prev = synced.current;
    if (!supabase || !prev) return;
    const next = new Map(list.map((i) => [i.id, i]));
    const upserts = list.filter((i) => prev.get(i.id) !== i);
    const deletes = [...prev.keys()].filter((id) => !next.has(id));
    synced.current = next;
    if (upserts.length === 0 && deletes.length === 0) return;

    (async () => {
      const results = await Promise.all([
        upserts.length
          ? supabase.from("items").upsert(
              upserts.map((i) => ({ owner: OWNER, kind, id: i.id, data: i, updated_at: new Date().toISOString() })),
            )
          : null,
        deletes.length ? supabase.from("items").delete().eq("owner", OWNER).eq("kind", kind).in("id", deletes) : null,
      ]);
      const failed = results.find((r) => r?.error);
      if (failed?.error) {
        console.warn(`[supabase] save ${kind}:`, failed.error.message);
        setStatus("error");
      } else {
        setStatus("synced");
      }
    })();
  }, [kind, list]);

  return status;
}
