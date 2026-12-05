// The letter currently being written. Shared by every screen in the compose flow
// (New message → date/mood → text/voice/photo → review → send).
// The complex task reuses the same screens to add or edit a message inside a collection:
// then `target` is set, and "Send" adds the message to that collection instead.
import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";

import type { CollectionMessage } from "@/data/collections";
import { ComposeDraft, getFriend, PROTOTYPE_TODAY, SavedDraft, SentLetter } from "@/data/compose";
import { useCollections } from "@/state/CollectionsContext";
import { useLetters } from "@/state/LettersContext";

/** The collection a message is being written for, and which message when editing one. */
export type CollectionTarget = { collectionId: string; messageId?: string };

const EMPTY: ComposeDraft = { text: "" };

type ComposeState = {
  draft: ComposeDraft;
  /** Set when editing a letter that’s already been sent. */
  editingId: string | null;
  /** Set when the draft was resumed from Drafts, so saving replaces it. */
  draftId: string | null;
  /** Set when adding to (or editing a message in) a collection. */
  target: CollectionTarget | null;
  /** Editing something that already exists: a sent letter, or a message in a collection. */
  isEditing: boolean;
  /** True once an edit differs from what was there before. */
  isDirty: boolean;
  update: (changes: Partial<ComposeDraft>) => void;
  startNew: (preset?: Partial<ComposeDraft>) => void;
  resumeDraft: (d: SavedDraft) => void;
  startEdit: (letter: SentLetter) => void;
  /** New message for a collection, addressed to the collection’s friend. */
  startCollectionMessage: (collectionId: string, toId: string) => void;
  /** Edit a message that’s already in a collection. */
  startCollectionEdit: (collectionId: string, toId: string, message: CollectionMessage) => void;
  /** Sends (or saves edits to) the letter and returns its id. */
  send: () => string;
  saveAsDraft: () => void;
  discard: () => void;
};

const ComposeContext = createContext<ComposeState | null>(null);

let nextId = 1;
// Random suffix: ids are unique across everyone's letters in the database, not just yours.
const newId = (prefix: string) => `${prefix}-${Date.now()}-${nextId++}-${Math.random().toString(36).slice(2, 8)}`;

export function ComposeProvider({ children }: { children: ReactNode }) {
  const { addSent, updateSent, saveDraft, deleteDraft } = useLetters();
  const { addMessage, updateMessage } = useCollections();
  const [draft, setDraft] = useState<ComposeDraft>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [original, setOriginal] = useState<string | null>(null);
  const [target, setTarget] = useState<CollectionTarget | null>(null);

  const update = useCallback((changes: Partial<ComposeDraft>) => setDraft((d) => ({ ...d, ...changes })), []);

  const startNew = useCallback((preset?: Partial<ComposeDraft>) => {
    setDraft({ ...EMPTY, ...preset });
    setEditingId(null);
    setDraftId(null);
    setTarget(null);
  }, []);

  const resumeDraft = useCallback((d: SavedDraft) => {
    const { id, savedAt, createdAt, ...rest } = d;
    setDraft(rest);
    setEditingId(null);
    setDraftId(id);
    setTarget(null);
  }, []);

  const startEdit = useCallback((l: SentLetter) => {
    const d: ComposeDraft = { toId: l.toId, openWhen: l.openWhen, kind: l.kind, text: l.text ?? "", voice: l.voice, photo: l.photo };
    setDraft(d);
    setOriginal(JSON.stringify(d));
    setEditingId(l.id);
    setDraftId(null);
    setTarget(null);
  }, []);

  const startCollectionMessage = useCallback((collectionId: string, toId: string) => {
    setDraft({ ...EMPTY, toId });
    setEditingId(null);
    setDraftId(null);
    setTarget({ collectionId });
  }, []);

  const startCollectionEdit = useCallback((collectionId: string, toId: string, m: CollectionMessage) => {
    const d: ComposeDraft = { toId, openWhen: m.openWhen, kind: m.kind, text: m.text ?? "", voice: m.voice, photo: m.photo };
    setDraft(d);
    setOriginal(JSON.stringify(d));
    setEditingId(null);
    setDraftId(null);
    setTarget({ collectionId, messageId: m.id });
  }, []);

  const send = useCallback(() => {
    const d = draft;
    if (!d.toId || !getFriend(d.toId) || !d.openWhen || !d.kind) throw new Error("Draft isn’t ready to send");
    // Only keep the content for the chosen format.
    const content = {
      text: d.kind === "text" ? d.text.trim() : undefined,
      voice: d.kind === "voice" ? d.voice : undefined,
      photo: d.kind === "photo" ? d.photo : undefined,
    };
    if (target) {
      if (target.messageId) {
        updateMessage(target.collectionId, target.messageId, { openWhen: d.openWhen, kind: d.kind, ...content });
        return target.messageId;
      }
      const id = newId("message");
      addMessage(target.collectionId, { id, openWhen: d.openWhen, kind: d.kind, createdAt: Date.now(), ...content });
      return id;
    }
    if (editingId) {
      updateSent(editingId, { toId: d.toId, openWhen: d.openWhen, kind: d.kind, label: undefined, ...content });
      return editingId;
    }
    const id = newId("sent");
    addSent({ id, toId: d.toId, openWhen: d.openWhen, kind: d.kind, sentAt: PROTOTYPE_TODAY, createdAt: Date.now(), ...content });
    if (draftId) deleteDraft(draftId);
    return id;
  }, [draft, target, editingId, draftId, addSent, updateSent, deleteDraft, addMessage, updateMessage]);

  const saveAsDraft = useCallback(() => {
    saveDraft({ ...draft, id: draftId ?? newId("draft"), savedAt: PROTOTYPE_TODAY, createdAt: Date.now() });
  }, [draft, draftId, saveDraft]);

  const discard = useCallback(() => {
    if (draftId) deleteDraft(draftId);
    setDraft(EMPTY);
    setDraftId(null);
    setEditingId(null);
    setTarget(null);
  }, [draftId, deleteDraft]);

  const isEditing = editingId !== null || !!target?.messageId;
  const isDirty = isEditing && original !== JSON.stringify(draft);

  const value = useMemo(
    () => ({
      draft, editingId, draftId, target, isEditing, isDirty,
      update, startNew, resumeDraft, startEdit, startCollectionMessage, startCollectionEdit, send, saveAsDraft, discard,
    }),
    [
      draft, editingId, draftId, target, isEditing, isDirty,
      update, startNew, resumeDraft, startEdit, startCollectionMessage, startCollectionEdit, send, saveAsDraft, discard,
    ],
  );

  return <ComposeContext.Provider value={value}>{children}</ComposeContext.Provider>;
}

export function useCompose(): ComposeState {
  const ctx = useContext(ComposeContext);
  if (!ctx) throw new Error("useCompose must be used inside <ComposeProvider>");
  return ctx;
}
