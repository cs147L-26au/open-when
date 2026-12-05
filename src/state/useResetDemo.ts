import { useCallback } from "react";

import { PROTOTYPE_TODAY } from "@/data/compose";
import { supabase } from "@/lib/supabase";
import { useAccount } from "@/state/AccountContext";
import { useCollections } from "@/state/CollectionsContext";
import { useCompose } from "@/state/ComposeContext";
import { useFriends } from "@/state/FriendsContext";
import { useLetters } from "@/state/LettersContext";

/**
 * Puts the demo account (@jamie) back the way the usability test starts: the database function
 * reset_demo (supabase/demo.sql) rewrites its friends, letters and collections, then everything
 * reloads. Resolves with an error message if it couldn't.
 */
export function useResetDemo() {
  const { resetDemo, reload: reloadLetters } = useLetters();
  const { reload: reloadFriends } = useFriends();
  const { resetAccount } = useAccount();
  const { resetCollections, reload: reloadCollections } = useCollections();
  const { startNew } = useCompose();
  return useCallback(async (): Promise<string | undefined> => {
    if (!supabase) return "Supabase isn’t set up.";
    const { error } = await supabase.rpc("reset_demo", { p_today: PROTOTYPE_TODAY });
    if (error) return error.message;
    resetDemo();
    resetAccount();
    resetCollections();
    startNew();
    await reloadFriends();
    await Promise.all([reloadLetters(), reloadCollections()]);
    return undefined;
  }, [resetDemo, resetAccount, resetCollections, startNew, reloadFriends, reloadLetters, reloadCollections]);
}
