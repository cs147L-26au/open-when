// Collections you’re building or have sent (complex task). Each collection goes to one friend
// and holds several "open when" messages that each unlock on their own day or mood.
import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";

import { Collection, CollectionMessage } from "@/data/collections";
import { PROTOTYPE_TODAY } from "@/data/compose";
import { toStoredMedia, withSignedMedia } from "@/lib/media";
import { useAuth } from "@/state/AuthContext";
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

  /** Loads your collections again. */
  reload: () => Promise<void>;
  resetCollections: () => void;
};

const CollectionsContext = createContext<CollectionsState | null>(null);

let nextId = 1;
const newId = () => `collection-${Date.now()}-${nextId++}-${Math.random().toString(36).slice(2, 8)}`;

export function CollectionsProvider({ children }: { children: ReactNode }) {
  const { userId } = useAuth();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Collections you made (and their messages) are saved in Supabase. Your friend can see one
  // only once it's sent; photos and voice notes upload to storage that only the two of you can read.
  const { reload } = useSyncedList<Collection>({
    table: "collections",
    ownerColumn: "sender",
    userId,
    list: collections,
    setList: setCollections,
    columns: "id, recipient, data, sent_at",
    sortKey: (c) => c.createdAt,
    toRow: async (c) => {
      const messages = await Promise.all(c.messages.map((m) => toStoredMedia(m, userId!, c.toId, `${c.id}-${m.id}`)));
      return { id: c.id, recipient: c.toId, sent_at: c.sentAt ?? null, data: { name: c.name, createdAt: c.createdAt, messages } };
    },
    fromRows: async (rows) =>
      Promise.all(
        rows.map(async (r) => {
          const data = r.data as { name: string; createdAt: number; messages: CollectionMessage[] };
          return {
            id: r.id as string,
            toId: r.recipient as string,
            name: data.name,
            createdAt: data.createdAt,
            sentAt: (r.sent_at as string | null) ?? undefined,
            messages: await withSignedMedia(data.messages ?? []),
          };
        }),
      ),
  });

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
    setNotice(null);
  }, []);

  const value = useMemo(
    () => ({
      collections, getCollection, createCollection, updateCollection, deleteCollection, sendCollection,
      addMessage, updateMessage, deleteMessage, moveMessage,
      notice, showNotice, reload, resetCollections,
    }),
    [
      collections, getCollection, createCollection, updateCollection, deleteCollection, sendCollection,
      addMessage, updateMessage, deleteMessage, moveMessage,
      notice, showNotice, reload, resetCollections,
    ],
  );

  return <CollectionsContext.Provider value={value}>{children}</CollectionsContext.Provider>;
}

export function useCollections(): CollectionsState {
  const ctx = useContext(CollectionsContext);
  if (!ctx) throw new Error("useCollections must be used inside <CollectionsProvider>");
  return ctx;
}
