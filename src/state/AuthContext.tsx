// Who's signed in. Accounts are Supabase Auth users (email + password); each has a profile row
// (username, display name) that a database trigger creates at sign-up.
import type { Session } from "@supabase/supabase-js";
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

import type { Profile } from "@/data/compose";
import { supabase } from "@/lib/supabase";

type Result = { error?: string; needsConfirmation?: boolean };

type AuthState = {
  /** False until the saved session (if any) has been checked at launch. */
  ready: boolean;
  session: Session | null;
  userId: string | null;
  profile: Profile | null;
  signIn: (email: string, password: string) => Promise<Result>;
  signUp: (fields: { email: string; password: string; username: string; displayName: string }) => Promise<Result>;
  signOut: () => Promise<void>;
  /** Saves a new display name and/or username. Returns an error message if the username is taken. */
  updateProfile: (changes: { display_name?: string; username?: string }) => Promise<Result>;
};

const AuthContext = createContext<AuthState | null>(null);

/** Supabase's messages, reworded for people. */
function friendly(message: string): string {
  if (/invalid login credentials/i.test(message)) return "That email and password don’t match an account.";
  if (/email not confirmed/i.test(message)) return "Confirm your email first: open the link we sent you, then sign in.";
  if (/already registered|already been registered/i.test(message)) return "There’s already an account with that email. Try signing in.";
  if (/password should be at least/i.test(message)) return "Use at least 6 characters for your password.";
  if (/rate limit|too many/i.test(message)) return "Too many tries. Wait a minute and try again.";
  if (/unable to validate email|invalid format|email address .* invalid/i.test(message)) return "That doesn’t look like an email address.";
  if (/network|fetch/i.test(message)) return "Can’t reach Open When. Check your internet connection.";
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!supabase);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const userId = session?.user.id ?? null;

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session) setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (!s) {
        setProfile(null);
        setReady(true);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Load the profile whenever the signed-in account changes.
  useEffect(() => {
    if (!supabase || !userId) return;
    let active = true;
    supabase
      .from("profiles")
      .select("id, username, display_name, avatar")
      .eq("id", userId)
      .single()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) console.warn("[auth] profile:", error.message);
        setProfile(data ?? null);
        setReady(true);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const signIn = useCallback(async (email: string, password: string): Promise<Result> => {
    if (!supabase) return { error: "Supabase isn’t set up in .env." };
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    return error ? { error: friendly(error.message) } : {};
  }, []);

  const signUp = useCallback(
    async ({ email, password, username, displayName }: { email: string; password: string; username: string; displayName: string }): Promise<Result> => {
      if (!supabase) return { error: "Supabase isn’t set up in .env." };
      const { data: available } = await supabase.rpc("username_available", { p_username: username });
      if (available === false) return { error: "That username is taken. Try another." };
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { username, display_name: displayName.trim() } },
      });
      if (error) return { error: friendly(error.message) };
      // With "Confirm email" on, there's no session until the link in the email is opened.
      return data.session ? {} : { needsConfirmation: true };
    },
    [],
  );

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut();
  }, []);

  const updateProfile = useCallback(
    async (changes: { display_name?: string; username?: string }): Promise<Result> => {
      if (!supabase || !userId) return { error: "You’re signed out." };
      const { data, error } = await supabase
        .from("profiles")
        .update(changes)
        .eq("id", userId)
        .select("id, username, display_name, avatar")
        .single();
      if (error) return { error: error.code === "23505" ? "That username is already taken." : friendly(error.message) };
      setProfile(data);
      return {};
    },
    [userId],
  );

  const value = useMemo(
    () => ({ ready, session, userId, profile, signIn, signUp, signOut, updateProfile }),
    [ready, session, userId, profile, signIn, signUp, signOut, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
