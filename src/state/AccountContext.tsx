// Your profile (saved in Supabase), plus notification preferences and ring pairing (on this phone).
import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";

import { Account, INITIAL_NOTIFICATIONS, NotificationPrefs } from "@/data/account";
import { useAuth } from "@/state/AuthContext";

type AccountState = {
  account: Account;
  /** Saves name and username to your profile. Resolves with an error message if that fails. */
  updateAccount: (a: Account) => Promise<string | undefined>;
  notifications: NotificationPrefs;
  setNotifications: (n: NotificationPrefs) => void;
  ringConnected: boolean;
  setRingConnected: (connected: boolean) => void;
  resetAccount: () => void;
};

const AccountContext = createContext<AccountState | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const { profile, updateProfile } = useAuth();
  // Profile photos stay on this phone for now (Wizard of Oz); name and username are saved.
  const [photoUri, setPhotoUri] = useState<string | undefined>();
  const [notifications, setNotifications] = useState<NotificationPrefs>(INITIAL_NOTIFICATIONS);
  const [ringConnected, setRingConnected] = useState(true);

  const account = useMemo<Account>(
    () => ({ displayName: profile?.display_name ?? "", username: profile?.username ?? "", photoUri }),
    [profile, photoUri],
  );

  const updateAccount = useCallback(
    async (a: Account) => {
      setPhotoUri(a.photoUri);
      if (a.displayName === profile?.display_name && a.username === profile?.username) return undefined;
      const { error } = await updateProfile({ display_name: a.displayName, username: a.username });
      return error;
    },
    [profile, updateProfile],
  );

  const resetAccount = useCallback(() => {
    setPhotoUri(undefined);
    setNotifications(INITIAL_NOTIFICATIONS);
    setRingConnected(true);
  }, []);

  const value = useMemo(
    () => ({ account, updateAccount, notifications, setNotifications, ringConnected, setRingConnected, resetAccount }),
    [account, updateAccount, notifications, ringConnected, resetAccount],
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountState {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used inside <AccountProvider>");
  return ctx;
}
