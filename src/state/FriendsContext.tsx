// Who you're friends with, and friend requests in both directions, saved in Supabase
// (the friendships table). Friend requests from other phones show up live.
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { Friend, getFriend, PEOPLE, Profile, setPeople, toFriend } from "@/data/compose";
import { normalizeUsername } from "@/data/friends";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/state/AuthContext";

type FriendsState = {
  /** False until your friends have loaded after signing in. */
  loaded: boolean;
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
  /** Loads friends and requests again (after Reset demo, or pull to refresh). */
  reload: () => Promise<void>;
  resetFriends: () => void;
  /** Set once you allow contacts access, so Find from contacts goes straight to the list. */
  contactsSynced: boolean;
  syncContacts: () => void;
};

type Row = { requester: string; addressee: string; status: "pending" | "accepted" };

const FriendsContext = createContext<FriendsState | null>(null);

const resolve = (ids: string[]) => ids.map(getFriend).filter((f): f is Friend => !!f);

export function FriendsProvider({ children }: { children: ReactNode }) {
  const { userId } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [peopleVersion, setPeopleVersion] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [contactsSynced, setContactsSynced] = useState(false);
  const syncContacts = useCallback(() => setContactsSynced(true), []);
  const me = useRef(userId);
  me.current = userId;

  const reload = useCallback(async () => {
    if (!supabase || !userId) return;
    const [people, friendships] = await Promise.all([
      supabase.from("profiles").select("id, username, display_name, avatar"),
      supabase.from("friendships").select("requester, addressee, status"),
    ]);
    if (me.current !== userId) return; // signed out meanwhile
    if (people.error) console.warn("[friends] profiles:", people.error.message);
    if (friendships.error) console.warn("[friends] friendships:", friendships.error.message);
    setPeople(((people.data ?? []) as Profile[]).filter((p) => p.id !== userId).map(toFriend));
    setPeopleVersion((v) => v + 1);
    setRows((friendships.data ?? []) as Row[]);
    setLoaded(true);
  }, [userId]);

  useEffect(() => {
    setRows([]);
    setLoaded(false);
    setContactsSynced(false);
    if (!supabase || !userId) {
      setPeople([]);
      return;
    }
    reload();
    // Requests and accepts made on someone else's phone.
    const channel = supabase
      .channel(`friendships-${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "friendships" }, () => reload())
      .subscribe();
    return () => {
      supabase?.removeChannel(channel);
    };
  }, [userId, reload]);

  const other = useCallback((r: Row) => (r.requester === userId ? r.addressee : r.requester), [userId]);
  const friendIds = useMemo(() => rows.filter((r) => r.status === "accepted").map(other), [rows, other]);
  const incomingIds = useMemo(() => rows.filter((r) => r.status === "pending" && r.addressee === userId).map((r) => r.requester), [rows, userId]);
  const outgoingIds = useMemo(() => rows.filter((r) => r.status === "pending" && r.requester === userId).map((r) => r.addressee), [rows, userId]);

  const isFriend = useCallback((id: string) => friendIds.includes(id), [friendIds]);
  const findByUsername = useCallback(
    (username: string) => PEOPLE.find((p) => p.username === normalizeUsername(username)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [peopleVersion],
  );

  /** Changes the list right away, then saves; if saving fails, loads the real state back. */
  const save = useCallback(
    (optimistic: (prev: Row[]) => Row[], write: () => PromiseLike<{ error: { message: string } | null }>) => {
      setRows(optimistic);
      Promise.resolve(write()).then(({ error }) => {
        if (error) {
          console.warn("[friends] save:", error.message);
          reload();
        }
      });
    },
    [reload],
  );

  const pair = (a: string, b: string) => (r: Row) => (r.requester === a && r.addressee === b) || (r.requester === b && r.addressee === a);

  const sendRequest = useCallback(
    (id: string) => {
      if (!supabase || !userId) return;
      // They already asked you: sending one back just accepts theirs.
      if (rows.some((r) => r.requester === id && r.addressee === userId)) {
        save(
          (prev) => prev.map((r) => (r.requester === id && r.addressee === userId ? { ...r, status: "accepted" } : r)),
          () => supabase!.from("friendships").update({ status: "accepted" }).eq("requester", id).eq("addressee", userId),
        );
        return;
      }
      if (rows.some(pair(userId, id))) return;
      save(
        (prev) => [...prev, { requester: userId, addressee: id, status: "pending" }],
        () => supabase!.from("friendships").insert({ requester: userId, addressee: id }),
      );
    },
    [rows, userId, save],
  );

  const deletePair = useCallback(
    (id: string) => {
      if (!supabase || !userId) return;
      save(
        (prev) => prev.filter((r) => !pair(userId, id)(r)),
        () =>
          supabase!
            .from("friendships")
            .delete()
            .or(`and(requester.eq.${userId},addressee.eq.${id}),and(requester.eq.${id},addressee.eq.${userId})`),
      );
    },
    [userId, save],
  );

  const acceptRequest = useCallback(
    (id: string) => {
      if (!supabase || !userId) return;
      save(
        (prev) => prev.map((r) => (r.requester === id && r.addressee === userId ? { ...r, status: "accepted" } : r)),
        () => supabase!.from("friendships").update({ status: "accepted" }).eq("requester", id).eq("addressee", userId),
      );
    },
    [userId, save],
  );

  const resetFriends = useCallback(() => {
    setContactsSynced(false);
    reload();
  }, [reload]);

  const value = useMemo(
    () => ({
      loaded,
      friends: resolve(friendIds),
      incoming: resolve(incomingIds),
      outgoing: resolve(outgoingIds),
      isFriend,
      findByUsername,
      sendRequest,
      cancelRequest: deletePair,
      acceptRequest,
      declineRequest: deletePair,
      removeFriend: deletePair,
      reload,
      resetFriends,
      contactsSynced,
      syncContacts,
    }),
    // peopleVersion: names and pictures changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [loaded, friendIds, incomingIds, outgoingIds, isFriend, findByUsername, sendRequest, deletePair, acceptRequest, reload, resetFriends, contactsSynced, syncContacts, peopleVersion],
  );

  return <FriendsContext.Provider value={value}>{children}</FriendsContext.Provider>;
}

export function useFriends(): FriendsState {
  const ctx = useContext(FriendsContext);
  if (!ctx) throw new Error("useFriends must be used inside <FriendsProvider>");
  return ctx;
}
