// Collections you’re building or have sent (complex task). Each collection goes to one friend
// and holds several "open when" messages that each unlock on their own day or mood.
import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";

import { Collection, CollectionMessage, INITIAL_COLLECTIONS } from "@/data/collections";
import { PROTOTYPE_TODAY } from "@/data/compose";
import { useSyncedList } from "@/state/useSyncedList";

type CollectionsState = {
  /** Newest first, the order the Collections grid shows them in. */
  collections: Collection[];
  getCollection: (id: string | undefined) => Collection | undefined;
  /** Makes an empty draft collection and returns its id. */
  createCollection: (toId: string, name: string) => string;
  updateCollection: (id: string, changes: Partial<Pick<Collection, "toId" | "name">>) => void;
  deleteCollection: (id: string) => void;
  sendCollection: (id: string) => void;

  addMessage: (collectionId: string, message: CollectionMessage) => void;
  updateMessage: (collectionId: string, messageId: string, changes: Partial<CollectionMessage>) => void;
  deleteMessage: (collectionId: string, messageId: string) => void;
  /** Moves a message out of one collection and onto the end of another. */
  moveMessage: (fromId: string, messageId: string, toId: string) => void;

  /** Confirmation toast text ("Added to collection", "Collection deleted"). */
  notice: string | null;
  showNotice: (message: string) => void;

  resetCollections: () => void;
};

const CollectionsContext = createContext<CollectionsState | null>(null);

let nextId = 1;
const newId = () => `collection-${Date.now()}-${nextId++}`;

export function CollectionsProvider({ children }: { children: ReactNode }) {
  const [collections, setCollections] = useState<Collection[]>(INITIAL_COLLECTIONS);
  const [notice, setNotice] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Collections (and their messages) are saved in Supabase.
  useSyncedList("collection", collections, setCollections, (c) => c.createdAt);

  const getCollection = useCallback((id: string | undefined) => collections.find((c) => c.id === id), [collections]);

  const edit = useCallback((id: string, fn: (c: Collection) => Collection) => {
    setCollections((prev) => prev.map((c) => (c.id === id ? fn(c) : c)));
  }, []);

  const createCollection = useCallback((toId: string, name: string) => {
    const id = newId();
    setCollections((prev) => [{ id, toId, name: name.trim(), messages: [], createdAt: Date.now() }, ...prev]);
    return id;
  }, []);

  const updateCollection = useCallback(
    (id: string, changes: Partial<Pick<Collection, "toId" | "name">>) =>
      edit(id, (c) => ({ ...c, ...changes, name: (changes.name ?? c.name).trim() })),
    [edit],
  );

  const deleteCollection = useCallback((id: string) => setCollections((prev) => prev.filter((c) => c.id !== id)), []);

  const sendCollection = useCallback((id: string) => edit(id, (c) => ({ ...c, sentAt: PROTOTYPE_TODAY })), [edit]);

  const addMessage = useCallback(
    (collectionId: string, message: CollectionMessage) => edit(collectionId, (c) => ({ ...c, messages: [...c.messages, message] })),
    [edit],
  );

  const updateMessage = useCallback(
    (collectionId: string, messageId: string, changes: Partial<CollectionMessage>) =>
      edit(collectionId, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === messageId ? { ...m, ...changes } : m)) })),
    [edit],
  );

  const deleteMessage = useCallback(
    (collectionId: string, messageId: string) =>
      edit(collectionId, (c) => ({ ...c, messages: c.messages.filter((m) => m.id !== messageId) })),
    [edit],
  );

  const moveMessage = useCallback((fromId: string, messageId: string, toId: string) => {
    setCollections((prev) => {
      const message = prev.find((c) => c.id === fromId)?.messages.find((m) => m.id === messageId);
      if (!message) return prev;
      return prev.map((c) => {
        if (c.id === fromId) return { ...c, messages: c.messages.filter((m) => m.id !== messageId) };
        if (c.id === toId) return { ...c, messages: [...c.messages, message] };
        return c;
      });
    });
  }, []);

  const showNotice = useCallback((message: string) => {
    if (timer.current) clearTimeout(timer.current);
    setNotice(message);
    timer.current = setTimeout(() => setNotice(null), 3200);
  }, []);

  const resetCollections = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setCollections(INITIAL_COLLECTIONS);
    setNotice(null);
  }, []);

  const value = useMemo(
    () => ({
      collections, getCollection, createCollection, updateCollection, deleteCollection, sendCollection,
      addMessage, updateMessage, deleteMessage, moveMessage,
      notice, showNotice, resetCollections,
    }),
    [
      collections, getCollection, createCollection, updateCollection, deleteCollection, sendCollection,
      addMessage, updateMessage, deleteMessage, moveMessage,
      notice, showNotice, resetCollections,
    ],
  );

  return <CollectionsContext.Provider value={value}>{children}</CollectionsContext.Provider>;
}

export function useCollections(): CollectionsState {
  const ctx = useContext(CollectionsContext);
  if (!ctx) throw new Error("useCollections must be used inside <CollectionsProvider>");
  return ctx;
}
