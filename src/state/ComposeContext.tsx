// The letter currently being written. Shared by every screen in the compose flow
// (New message → date/mood → text/voice/photo → review → send).
import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";

import { ComposeDraft, getFriend, PROTOTYPE_TODAY, SavedDraft, SentLetter } from "@/data/compose";
import { useLetters } from "@/state/LettersContext";

const EMPTY: ComposeDraft = { text: "" };

type ComposeState = {
  draft: ComposeDraft;
  /** Set when editing a letter that's already been sent. */
  editingId: string | null;
  /** Set when the draft was resumed from Drafts, so saving replaces it. */
  draftId: string | null;
  /** True once an edit to a sent letter differs from what was sent. */
  isDirty: boolean;
  update: (changes: Partial<ComposeDraft>) => void;
  startNew: (preset?: Partial<ComposeDraft>) => void;
  resumeDraft: (d: SavedDraft) => void;
  startEdit: (letter: SentLetter) => void;
  /** Sends (or saves edits to) the letter and returns its id. */
  send: () => string;
  saveAsDraft: () => void;
  discard: () => void;
};

const ComposeContext = createContext<ComposeState | null>(null);

let nextId = 1;
const newId = (prefix: string) => `${prefix}-${Date.now()}-${nextId++}`;

export function ComposeProvider({ children }: { children: ReactNode }) {
  const { addSent, updateSent, saveDraft, deleteDraft } = useLetters();
  const [draft, setDraft] = useState<ComposeDraft>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [original, setOriginal] = useState<string | null>(null);

  const update = useCallback((changes: Partial<ComposeDraft>) => setDraft((d) => ({ ...d, ...changes })), []);

  const startNew = useCallback((preset?: Partial<ComposeDraft>) => {
    setDraft({ ...EMPTY, ...preset });
    setEditingId(null);
    setDraftId(null);
  }, []);

  const resumeDraft = useCallback((d: SavedDraft) => {
    const { id, savedAt, createdAt, ...rest } = d;
    setDraft(rest);
    setEditingId(null);
    setDraftId(id);
  }, []);

  const startEdit = useCallback((l: SentLetter) => {
    const d: ComposeDraft = { toId: l.toId, openWhen: l.openWhen, kind: l.kind, text: l.text ?? "", voice: l.voice, photo: l.photo };
    setDraft(d);
    setOriginal(JSON.stringify(d));
    setEditingId(l.id);
    setDraftId(null);
  }, []);

  const send = useCallback(() => {
    const d = draft;
    if (!d.toId || !getFriend(d.toId) || !d.openWhen || !d.kind) throw new Error("Draft isn't ready to send");
    // Only keep the content for the chosen format.
    const content = {
      text: d.kind === "text" ? d.text.trim() : undefined,
      voice: d.kind === "voice" ? d.voice : undefined,
      photo: d.kind === "photo" ? d.photo : undefined,
    };
    if (editingId) {
      updateSent(editingId, { toId: d.toId, openWhen: d.openWhen, kind: d.kind, label: undefined, ...content });
      return editingId;
    }
    const id = newId("sent");
    addSent({ id, toId: d.toId, openWhen: d.openWhen, kind: d.kind, sentAt: PROTOTYPE_TODAY, createdAt: Date.now(), ...content });
    if (draftId) deleteDraft(draftId);
    return id;
  }, [draft, editingId, draftId, addSent, updateSent, deleteDraft]);

  const saveAsDraft = useCallback(() => {
    saveDraft({ ...draft, id: draftId ?? newId("draft"), savedAt: PROTOTYPE_TODAY, createdAt: Date.now() });
  }, [draft, draftId, saveDraft]);

  const discard = useCallback(() => {
    if (draftId) deleteDraft(draftId);
    setDraft(EMPTY);
    setDraftId(null);
    setEditingId(null);
  }, [draftId, deleteDraft]);

  const isDirty = editingId !== null && original !== JSON.stringify(draft);

  const value = useMemo(
    () => ({ draft, editingId, draftId, isDirty, update, startNew, resumeDraft, startEdit, send, saveAsDraft, discard }),
    [draft, editingId, draftId, isDirty, update, startNew, resumeDraft, startEdit, send, saveAsDraft, discard],
  );

  return <ComposeContext.Provider value={value}>{children}</ComposeContext.Provider>;
}

export function useCompose(): ComposeState {
  const ctx = useContext(ComposeContext);
  if (!ctx) throw new Error("useCompose must be used inside <ComposeProvider>");
  return ctx;
}
