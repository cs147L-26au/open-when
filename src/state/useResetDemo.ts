import { useCallback } from "react";

import { useAccount } from "@/state/AccountContext";
import { useCompose } from "@/state/ComposeContext";
import { useFriends } from "@/state/FriendsContext";
import { useLetters } from "@/state/LettersContext";

/** Puts letters, friends, and account back the way they started, for the next usability test. */
export function useResetDemo() {
  const { resetDemo } = useLetters();
  const { resetFriends } = useFriends();
  const { resetAccount } = useAccount();
  const { startNew } = useCompose();
  return useCallback(() => {
    resetDemo();
    resetFriends();
    resetAccount();
    startNew();
  }, [resetDemo, resetFriends, resetAccount, startNew]);
}
