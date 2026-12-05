// Supabase client: accounts (Supabase Auth), the database, and photo/voice storage.
// The URL and anon key come from .env (EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY);
// see .env.example. The anon key is safe in the app: row-level security decides what each
// signed-in person can read and write (supabase/schema.sql).
import "react-native-url-polyfill/auto";

import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { AppState, Platform } from "react-native";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// Keeps you signed in between launches. Builds made before AsyncStorage was added don't have the
// native module, so they fall back to memory (you sign in again after closing the app).
type Storage = { getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>; removeItem: (k: string) => Promise<void> };
function sessionStorage(): Storage {
  try {
    const AsyncStorage = require("@react-native-async-storage/async-storage").default as Storage;
    return AsyncStorage;
  } catch {
    const memory = new Map<string, string>();
    return {
      getItem: async (k) => memory.get(k) ?? null,
      setItem: async (k, v) => void memory.set(k, v),
      removeItem: async (k) => void memory.delete(k),
    };
  }
}

// iOS sometimes reuses a connection the server already closed after a quiet spell, and the next
// request fails at once with "The network connection was lost" before it reaches Supabase.
// Trying again (twice, briefly) gets a fresh connection, so letters and friend requests still save.
const CONNECTION_DROPPED = /network connection was lost|network request failed/i;
async function fetchWithRetry(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fetch(input, init);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      if (attempt >= 2 || !CONNECTION_DROPPED.test(message) || init?.signal?.aborted) throw e;
      await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
    }
  }
}

export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: { storage: sessionStorage(), autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
        global: { fetch: fetchWithRetry },
      })
    : null;

// Refresh the sign-in token only while the app is open (Supabase's recommended setup for React Native).
if (supabase && Platform.OS !== "web") {
  AppState.addEventListener("change", (state) => {
    if (state === "active") supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

/** The database client, for code that only runs once someone is signed in. */
export function db(): SupabaseClient {
  if (!supabase) throw new Error("Supabase isn’t set up: add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to .env");
  return supabase;
}
