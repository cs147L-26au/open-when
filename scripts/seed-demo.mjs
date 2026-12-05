// Fills the demo account with mock data. Run after the three SQL files (see README):
//   node --env-file=.env scripts/seed-demo.mjs
// 1. Signs in as @pri and uploads her voice letter to storage (only Pri and Jamie can read it).
// 2. Signs in as @jamie and runs reset_demo(), which writes friends, letters and collections.
// Uses the test accounts' shared password from supabase/test-accounts.sql.
import { readFileSync } from "node:fs";

import { createClient } from "@supabase/supabase-js";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const PASSWORD = process.env.TEST_PASSWORD ?? "openwhen147";
if (!url || !key) throw new Error("Missing EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY (run with --env-file=.env)");

const client = () => createClient(url, key, { auth: { persistSession: false } });
const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time

async function signIn(username) {
  const c = client();
  const { data, error } = await c.auth.signInWithPassword({ email: `${username}@openwhen.test`, password: PASSWORD });
  if (error) throw new Error(`Sign in as @${username}: ${error.message}`);
  return { c, id: data.user.id };
}

const pri = await signIn("pri");
const jamie = await signIn("jamie");

const audio = readFileSync(new URL("../assets/audio/pri-first-day.m4a", import.meta.url));
const path = `${pri.id}/${jamie.id}/pri-first-day.m4a`;
const up = await pri.c.storage.from("media").upload(path, audio, { contentType: "audio/mp4", upsert: true });
if (up.error) throw new Error(`Upload Pri's voice letter: ${up.error.message}`);
console.log("Uploaded", path);

const reset = await jamie.c.rpc("reset_demo", { p_today: today });
if (reset.error) throw new Error(`reset_demo: ${reset.error.message}`);
console.log(`Demo data loaded for @jamie (today = ${today}).`);
