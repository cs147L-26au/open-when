import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";

import { INITIAL_SENT, SavedDraft, SentLetter } from "@/data/compose";
import { INITIAL_LETTERS, Letter } from "@/data/letters";
import { SyncStatus, useSyncedList } from "@/state/useSyncedList";

export type LettersView = "Received" | "Sent";

type LettersState = {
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

  /** Whether sent letters and drafts are saved to Supabase. */
  syncStatus: SyncStatus;

  /** Puts every letter back the way it started, for running the next usability test. */
  resetDemo: () => void;
};

const LettersContext = createContext<LettersState | null>(null);

export function LettersProvider({ children }: { children: ReactNode }) {
  const [letters, setLetters] = useState<Letter[]>(INITIAL_LETTERS);
  const [sent, setSent] = useState<SentLetter[]>(INITIAL_SENT);
  const [drafts, setDrafts] = useState<SavedDraft[]>([]);
  const [view, setView] = useState<LettersView>("Received");
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Sent letters and drafts are saved in Supabase. Received letters stay demo data ("Wizard of Oz").
  const sentStatus = useSyncedList("sent", sent, setSent, (l) => l.createdAt ?? Date.parse(l.sentAt));
  const draftStatus = useSyncedList("draft", drafts, setDrafts, (d) => d.createdAt);
  const syncStatus: SyncStatus = sentStatus === "error" || draftStatus === "error" ? "error" : sentStatus;

  const getLetter = useCallback((id: string) => letters.find((l) => l.id === id), [letters]);

  const markOpened = useCallback((id: string) => {
    setLetters((prev) => prev.map((l) => (l.id === id ? { ...l, status: "opened" } : l)));
  }, []);

  const deleteLetter = useCallback((id: string) => {
    setLetters((prev) => prev.filter((l) => l.id !== id));
  }, []);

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

  const resetDemo = useCallback(() => {
    setLetters(INITIAL_LETTERS);
    setSent(INITIAL_SENT);
    setDrafts([]);
    setView("Received");
    setHighlightId(null);
    setNotice(null);
  }, []);

  const value = useMemo(
    () => ({
      letters, getLetter, markOpened, deleteLetter,
      sent, drafts, getSent, addSent, updateSent, deleteSent, saveDraft, deleteDraft,
      view, setView, highlightId, notice, showNotice, showOnLetters,
      syncStatus, resetDemo,
    }),
    [
      letters, getLetter, markOpened, deleteLetter,
      sent, drafts, getSent, addSent, updateSent, deleteSent, saveDraft, deleteDraft,
      view, highlightId, notice, showNotice, showOnLetters,
      syncStatus, resetDemo,
    ],
  );

  return <LettersContext.Provider value={value}>{children}</LettersContext.Provider>;
}

export function useLetters(): LettersState {
  const ctx = useContext(LettersContext);
  if (!ctx) throw new Error("useLetters must be used inside <LettersProvider>");
  return ctx;
}
