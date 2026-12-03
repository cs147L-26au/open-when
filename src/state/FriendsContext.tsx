// Who you’re friends with, and friend requests in both directions.
import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";

import { Friend, getFriend, PEOPLE } from "@/data/compose";
import {
  INITIAL_FRIEND_IDS,
  INITIAL_INCOMING_REQUESTS,
  INITIAL_OUTGOING_REQUESTS,
  normalizeUsername,
} from "@/data/friends";

type FriendsState = {
  friends: Friend[];
  incoming: Friend[];
  outgoing: Friend[];
  isFriend: (id: string) => boolean;
  findByUsername: (username: string) => Friend | undefined;
  sendRequest: (id: string) => void;
  cancelRequest: (id: string) => void;
  acceptRequest: (id: string) => void;
  declineRequest: (id: string) => void;
  removeFriend: (id: string) => void;
  resetFriends: () => void;
  /** Set once you allow contacts access, so Find from contacts goes straight to the list. */
  contactsSynced: boolean;
  syncContacts: () => void;
};

const FriendsContext = createContext<FriendsState | null>(null);

const resolve = (ids: string[]) => ids.map(getFriend).filter((f): f is Friend => !!f);

export function FriendsProvider({ children }: { children: ReactNode }) {
  const [friendIds, setFriendIds] = useState(INITIAL_FRIEND_IDS);
  const [incomingIds, setIncomingIds] = useState(INITIAL_INCOMING_REQUESTS);
  const [outgoingIds, setOutgoingIds] = useState(INITIAL_OUTGOING_REQUESTS);
  const [contactsSynced, setContactsSynced] = useState(false);
  const syncContacts = useCallback(() => setContactsSynced(true), []);

  const isFriend = useCallback((id: string) => friendIds.includes(id), [friendIds]);
  const findByUsername = useCallback(
    (username: string) => PEOPLE.find((p) => p.username === normalizeUsername(username)),
    [],
  );

  const sendRequest = useCallback((id: string) => setOutgoingIds((p) => (p.includes(id) ? p : [...p, id])), []);
  const cancelRequest = useCallback((id: string) => setOutgoingIds((p) => p.filter((x) => x !== id)), []);
  const acceptRequest = useCallback((id: string) => {
    setIncomingIds((p) => p.filter((x) => x !== id));
    setFriendIds((p) => (p.includes(id) ? p : [...p, id]));
  }, []);
  const declineRequest = useCallback((id: string) => setIncomingIds((p) => p.filter((x) => x !== id)), []);
  const removeFriend = useCallback((id: string) => setFriendIds((p) => p.filter((x) => x !== id)), []);
  const resetFriends = useCallback(() => {
    setFriendIds(INITIAL_FRIEND_IDS);
    setIncomingIds(INITIAL_INCOMING_REQUESTS);
    setOutgoingIds(INITIAL_OUTGOING_REQUESTS);
    setContactsSynced(false);
  }, []);

  const value = useMemo(
    () => ({
      friends: resolve(friendIds),
      incoming: resolve(incomingIds),
      outgoing: resolve(outgoingIds),
      isFriend,
      findByUsername,
      sendRequest,
      cancelRequest,
      acceptRequest,
      declineRequest,
      removeFriend,
      resetFriends,
      contactsSynced,
      syncContacts,
    }),
    [
      friendIds, incomingIds, outgoingIds, isFriend, findByUsername, sendRequest, cancelRequest, acceptRequest,
      declineRequest, removeFriend, resetFriends, contactsSynced, syncContacts,
    ],
  );

  return <FriendsContext.Provider value={value}>{children}</FriendsContext.Provider>;
}

export function useFriends(): FriendsState {
  const ctx = useContext(FriendsContext);
  if (!ctx) throw new Error("useFriends must be used inside <FriendsProvider>");
  return ctx;
}
