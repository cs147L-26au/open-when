import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import type { CollectionMessage } from "@/data/collections";
import { DEFAULT_TIME, fromISO, getFriend, longDate, PROTOTYPE_TODAY, SavedDraft, SentLetter } from "@/data/compose";
import { Letter, ReceivedCollection, setReceivedCollections } from "@/data/letters";
import { toStoredMedia, withSignedMedia } from "@/lib/media";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/state/AuthContext";
import { useFriends } from "@/state/FriendsContext";
import { SyncStatus, useSyncedList } from "@/state/useSyncedList";

export type LettersView = "Received" | "Sent";

type LettersState = {
  /** Letters friends sent you (on their own or in a collection). */
  letters: Letter[];
  getLetter: (id: string) => Letter | undefined;
  markOpened: (id: string) => void;
  deleteLetter: (id: string) => void;

  // Moderate task: letters you send.
  sent: SentLetter[];
  drafts: SavedDraft[];
  getSent: (id: string) => SentLetter | undefined;
  addSent: (letter: SentLetter) => void;
  updateSent: (id: string, changes: Partial<SentLetter>) => void;
  deleteSent: (id: string) => void;
  saveDraft: (draft: SavedDraft) => void;
  deleteDraft: (id: string) => void;

  /** Which Letters tab is showing. Lives here so other screens can send people to Sent. */
  view: LettersView;
  setView: (v: LettersView) => void;
  /** A sent letter to highlight briefly when the Letters screen appears. */
  highlightId: string | null;
  /** Confirmation toast text ("Draft saved", "Maya removed"). Any tab screen can show it. */
  notice: string | null;
  showNotice: (message: string) => void;
  showOnLetters: (opts: { view?: LettersView; highlightId?: string; notice?: string }) => void;

  /** Whether your letters are saved to Supabase. */
  syncStatus: SyncStatus;
  /** Loads received, sent and draft letters again. */
  reload: () => Promise<void>;
  /** Clears what's on screen (after Reset demo the data is reloaded). */
  resetDemo: () => void;
};

const LettersContext = createContext<LettersState | null>(null);

/** What a letter or collection message saves in its `data` column (plus a few seeded-only fields). */
type LetterData = Omit<CollectionMessage, "id" | "openedAt"> & {
  label?: string;
  /** Seeded letters: how the moment reads ("your first day"), and the line under the title. */
  phrase?: string;
  context?: string;
  peek?: string;
  openedAt?: string;
  hidden?: boolean;
};

const MOOD_PHRASE = (mood: string) => `you feel ${mood}`;

function peekOf(text?: string): string | undefined {
  if (!text) return undefined;
  const words = text.split(/\s+/).slice(0, 5).join(" ");
  return words.length < text.length ? `${words}…` : words;
}

/** A letter sent to you, as the Received screens show it. */
function toReceived(id: string, fromId: string, d: LetterData, receivedAt: string, openedAt?: string | null, collectionId?: string): Letter {
  const from = getFriend(fromId)?.name ?? "A friend";
  const rule = d.openWhen;
  const phrase = d.phrase ?? (rule.type === "date" ? longDate(rule.date) : MOOD_PHRASE(rule.mood));
  const context = d.context ?? `${from} set this to open ${rule.type === "date" ? "on" : "when"} ${phrase}`;
  let status: Letter["status"] = "locked";
  if (openedAt) status = "opened";
  else if (rule.type === "date") {
    const [h, m] = (rule.time ?? DEFAULT_TIME).split(":").map(Number);
    const unlock = fromISO(rule.date);
    unlock.setHours(h, m);
    if (Date.now() >= unlock.getTime()) status = "ready";
  }
  return {
    id,
    fromId,
    from,
    initials: getFriend(fromId)?.initials ?? from.slice(0, 2).toUpperCase(),
    kind: d.kind,
    openWhen: phrase,
    openWhenContext: context,
    receivedAt,
    status,
    opensOn: rule.type === "date" ? rule.date : undefined,
    text: d.text,
    transcript: d.voice?.transcript,
    voice: d.voice,
    photo: d.photo,
    peek: d.peek ?? peekOf(d.text ?? d.voice?.transcript),
    collectionId,
    createdAt: d.createdAt,
  };
}

export function LettersProvider({ children }: { children: ReactNode }) {
  const { userId } = useAuth();
  const { loaded: friendsLoaded, friends } = useFriends();
  const [letters, setLetters] = useState<Letter[]>([]);
  const [sent, setSent] = useState<SentLetter[]>([]);
  const [drafts, setDrafts] = useState<SavedDraft[]>([]);
  const [view, setView] = useState<LettersView>("Received");
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // ---------- Letters you sent (letters table, you're the sender) ----------
  const sentSync = useSyncedList<SentLetter>({
    table: "letters",
    ownerColumn: "sender",
    userId,
    list: sent,
    setList: setSent,
    columns: "id, recipient, data, sent_at, opened_at",
    sortKey: (l) => l.createdAt ?? Date.parse(l.sentAt),
    toRow: async (l) => {
      const stored = await toStoredMedia(l, userId!, l.toId, l.id);
      const { id, toId, sentAt, openedAt: _opened, ...data } = stored;
      return { id, recipient: toId, sent_at: sentAt, data };
    },
    fromRows: async (rows) =>
      withSignedMedia(
        rows.map((r) => ({
          ...(r.data as Omit<SentLetter, "id" | "toId" | "sentAt">),
          id: r.id as string,
          toId: r.recipient as string,
          sentAt: r.sent_at as string,
          openedAt: (r.opened_at as string | null) ?? undefined,
        })),
      ),
  });

  // ---------- Drafts (private, stay on the device that made them for their media) ----------
  const draftSync = useSyncedList<SavedDraft>({
    table: "drafts",
    ownerColumn: "owner",
    userId,
    list: drafts,
    setList: setDrafts,
    columns: "id, data",
    sortKey: (d) => d.createdAt,
    toRow: async (d) => ({ id: d.id, data: d }),
    fromRows: async (rows) => rows.map((r) => r.data as SavedDraft),
  });

  const syncStatus: SyncStatus = sentSync.status === "error" || draftSync.status === "error" ? "error" : sentSync.status;

  // ---------- Letters sent to you ----------
  const loadReceived = useCallback(async () => {
    if (!supabase || !userId) return;
    const [single, bundles] = await Promise.all([
      supabase.from("letters").select("id, sender, data, sent_at, opened_at").eq("recipient", userId),
      supabase.from("collections").select("id, sender, data, sent_at").eq("recipient", userId).not("sent_at", "is", null),
    ]);
    if (single.error) console.warn("[letters] received:", single.error.message);
    if (bundles.error) console.warn("[letters] received collections:", bundles.error.message);

    const received: Letter[] = (single.data ?? []).map((r) =>
      toReceived(r.id, r.sender, r.data as LetterData, r.sent_at, r.opened_at),
    );
    const collections: ReceivedCollection[] = [];
    for (const c of bundles.data ?? []) {
      const data = c.data as { name: string; messages: (LetterData & { id: string })[] };
      collections.push({ id: c.id, fromId: c.sender, from: getFriend(c.sender)?.name ?? "A friend", name: data.name });
      for (const m of data.messages ?? []) {
        if (m.hidden) continue;
        received.push(toReceived(m.id, c.sender, m, c.sent_at, m.openedAt, c.id));
      }
    }
    received.sort((a, b) => b.receivedAt.localeCompare(a.receivedAt) || (b.createdAt ?? 0) - (a.createdAt ?? 0));
    setReceivedCollections(collections);
    setLetters(await withSignedMedia(received));
  }, [userId]);

  // Names come from your friends list, so wait for it. Reload when friends change (new names).
  useEffect(() => {
    if (!userId) {
      setLetters([]);
      setReceivedCollections([]);
      return;
    }
    if (friendsLoaded) loadReceived();
  }, [userId, friendsLoaded, friends.length, loadReceived]);

  // Live: a friend sends you something, or opens something you sent.
  const reloadSent = sentSync.reload;
  useEffect(() => {
    if (!supabase || !userId) return;
    let t: ReturnType<typeof setTimeout> | null = null;
    const refresh = () => {
      if (t) clearTimeout(t);
      t = setTimeout(() => {
        loadReceived();
        reloadSent();
      }, 400);
    };
    const channel = supabase
      .channel(`letters-${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "letters" }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "collections" }, refresh)
      .subscribe();
    return () => {
      if (t) clearTimeout(t);
      supabase?.removeChannel(channel);
    };
  }, [userId, loadReceived, reloadSent]);

  const getLetter = useCallback((id: string) => letters.find((l) => l.id === id), [letters]);

  const markOpened = useCallback(
    (id: string) => {
      const letter = letters.find((l) => l.id === id);
      setLetters((prev) => prev.map((l) => (l.id === id ? { ...l, status: "opened" } : l)));
      if (!supabase || !letter || letter.status === "opened") return;
      const call = letter.collectionId
        ? supabase.rpc("open_collection_message", { p_collection: letter.collectionId, p_message: id, p_today: PROTOTYPE_TODAY })
        : supabase.rpc("open_letter", { p_id: id, p_today: PROTOTYPE_TODAY });
      call.then(({ error }) => error && console.warn("[letters] open:", error.message));
    },
    [letters],
  );

  const deleteLetter = useCallback(
    (id: string) => {
      const letter = letters.find((l) => l.id === id);
      setLetters((prev) => prev.filter((l) => l.id !== id));
      if (!supabase || !letter) return;
      const call = letter.collectionId
        ? supabase.rpc("hide_collection_message", { p_collection: letter.collectionId, p_message: id })
        : supabase.rpc("hide_letter", { p_id: id });
      call.then(({ error }) => error && console.warn("[letters] delete:", error.message));
    },
    [letters],
  );

  const getSent = useCallback((id: string) => sent.find((l) => l.id === id), [sent]);
  const addSent = useCallback((letter: SentLetter) => setSent((prev) => [letter, ...prev]), []);
  const updateSent = useCallback((id: string, changes: Partial<SentLetter>) => {
    setSent((prev) => prev.map((l) => (l.id === id ? { ...l, ...changes } : l)));
  }, []);
  const deleteSent = useCallback((id: string) => setSent((prev) => prev.filter((l) => l.id !== id)), []);
  const saveDraft = useCallback((draft: SavedDraft) => {
    setDrafts((prev) => [draft, ...prev.filter((d) => d.id !== draft.id)]);
  }, []);
  const deleteDraft = useCallback((id: string) => setDrafts((prev) => prev.filter((d) => d.id !== id)), []);

  const showOnLetters = useCallback((opts: { view?: LettersView; highlightId?: string; notice?: string }) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (opts.view) setView(opts.view);
    setHighlightId(opts.highlightId ?? null);
    setNotice(opts.notice ?? null);
    if (opts.highlightId) timers.current.push(setTimeout(() => setHighlightId(null), 2200));
    if (opts.notice) timers.current.push(setTimeout(() => setNotice(null), 3200));
  }, []);

  const showNotice = useCallback((message: string) => showOnLetters({ notice: message }), [showOnLetters]);

  const reloadDrafts = draftSync.reload;
  const reload = useCallback(async () => {
    await Promise.all([loadReceived(), reloadSent(), reloadDrafts()]);
  }, [loadReceived, reloadSent, reloadDrafts]);

  const resetDemo = useCallback(() => {
    setView("Received");
    setHighlightId(null);
    setNotice(null);
  }, []);

  const value = useMemo(
    () => ({
      letters, getLetter, markOpened, deleteLetter,
      sent, drafts, getSent, addSent, updateSent, deleteSent, saveDraft, deleteDraft,
      view, setView, highlightId, notice, showNotice, showOnLetters,
      syncStatus, reload, resetDemo,
    }),
    [
      letters, getLetter, markOpened, deleteLetter,
      sent, drafts, getSent, addSent, updateSent, deleteSent, saveDraft, deleteDraft,
      view, highlightId, notice, showNotice, showOnLetters,
      syncStatus, reload, resetDemo,
    ],
  );

  return <LettersContext.Provider value={value}>{children}</LettersContext.Provider>;
}

export function useLetters(): LettersState {
  const ctx = useContext(LettersContext);
  if (!ctx) throw new Error("useLetters must be used inside <LettersProvider>");
  return ctx;
}
