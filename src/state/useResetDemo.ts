import { useCallback } from "react";

import { useAccount } from "@/state/AccountContext";
import { useCollections } from "@/state/CollectionsContext";
import { useCompose } from "@/state/ComposeContext";
import { useFriends } from "@/state/FriendsContext";
import { useLetters } from "@/state/LettersContext";

/** Puts letters, collections, friends, and account back the way they started, for the next usability test. */
export function useResetDemo() {
  const { resetDemo } = useLetters();
  const { resetFriends } = useFriends();
  const { resetAccount } = useAccount();
  const { resetCollections } = useCollections();
  const { startNew } = useCompose();
  return useCallback(() => {
    resetDemo();
    resetFriends();
    resetAccount();
    resetCollections();
    startNew();
  }, [resetDemo, resetFriends, resetAccount, resetCollections, startNew]);
}
