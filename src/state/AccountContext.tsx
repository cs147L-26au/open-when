// Your profile, notification preferences, ring, and (simulated) sign-in.
import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";

import { Account, INITIAL_ACCOUNT, INITIAL_NOTIFICATIONS, NotificationPrefs } from "@/data/account";

type AccountState = {
  account: Account;
  updateAccount: (a: Account) => void;
  notifications: NotificationPrefs;
  setNotifications: (n: NotificationPrefs) => void;
  ringConnected: boolean;
  setRingConnected: (connected: boolean) => void;
  signedIn: boolean;
  setSignedIn: (signedIn: boolean) => void;
  resetAccount: () => void;
};

const AccountContext = createContext<AccountState | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [account, updateAccount] = useState<Account>(INITIAL_ACCOUNT);
  const [notifications, setNotifications] = useState<NotificationPrefs>(INITIAL_NOTIFICATIONS);
  const [ringConnected, setRingConnected] = useState(true);
  const [signedIn, setSignedIn] = useState(true);

  const resetAccount = useCallback(() => {
    updateAccount(INITIAL_ACCOUNT);
    setNotifications(INITIAL_NOTIFICATIONS);
    setRingConnected(true);
    setSignedIn(true);
  }, []);

  const value = useMemo(
    () => ({ account, updateAccount, notifications, setNotifications, ringConnected, setRingConnected, signedIn, setSignedIn, resetAccount }),
    [account, notifications, ringConnected, signedIn, resetAccount],
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountState {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used inside <AccountProvider>");
  return ctx;
}
