// Data for the Friends flow (Figma "Friends · find, connect, and send").
// Hard-coded for the prototype, like the other data files.

/** Who you're already friends with when the demo starts (ids from PEOPLE in data/compose.ts). */
export const INITIAL_FRIEND_IDS = ["maya", "pri", "brian", "sammy"];

/**
 * Two pending requests demonstrate handling each person independently. Maya stays a friend
 * for the letter-writing task, and Alex stays available for sending a new request.
 */
export const INITIAL_INCOMING_REQUESTS = ["jordan", "riley"];

/** Requests you've sent that haven't been accepted yet. */
export const INITIAL_OUTGOING_REQUESTS: string[] = [];

/** Letters, numbers, and periods — the Figma rule for usernames. */
export const USERNAME_PATTERN = /^[a-z0-9.]+$/;

export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/^@/, "").toLowerCase();
}
