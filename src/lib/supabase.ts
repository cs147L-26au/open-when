// Supabase client. The URL and anon key come from .env (EXPO_PUBLIC_SUPABASE_URL and
// EXPO_PUBLIC_SUPABASE_ANON_KEY); see .env.example. Without them the app runs on demo data only.
import "react-native-url-polyfill/auto";

import { createClient, SupabaseClient } from "@supabase/supabase-js";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey, { auth: { persistSession: false } }) : null;

/**
 * Every row belongs to one owner. The prototype has a single demo account, so everyone running
 * the app shares it ("Wizard of Oz": real accounts and sign-in are out of scope).
 */
export const OWNER = "demo";
