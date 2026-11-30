// Data for the Friends flow (Figma "Friends · find, connect, and send").
// Hard-coded for the prototype, like the other data files.

/** Who you're already friends with when the demo starts (ids from PEOPLE in data/compose.ts). */
export const INITIAL_FRIEND_IDS = ["maya", "pri", "brian", "sammy"];

/**
 * Someone waiting for you to accept. The Figma shows Maya here, but the moderate task needs
 * Maya to already be a friend (you send her a letter), so Jordan plays this part instead.
 */
export const INITIAL_INCOMING_REQUESTS = ["jordan"];

/** Requests you've sent that haven't been accepted yet. */
export const INITIAL_OUTGOING_REQUESTS: string[] = [];

/** Letters, numbers, and periods — the Figma rule for usernames. */
export const USERNAME_PATTERN = /^[a-z0-9.]+$/;

export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/^@/, "").toLowerCase();
}
