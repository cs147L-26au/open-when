// Data for the Friends flow (Figma "Friends · find, connect, and send").
// Hard-coded for the prototype, like the other data files.

/** Letters, numbers, and periods — the Figma rule for usernames. */
export const USERNAME_PATTERN = /^[a-z0-9.]+$/;

export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/^@/, "").toLowerCase();
}

/**
 * "Wizard of Oz" contacts sync: what the phone’s address book would return. People with an
 * `id` (their username) are on Open When when an account with that username exists; the rest can be invited. Nothing leaves the device.
 */
export type Contact = { name: string; id?: string };

export const CONTACTS: Contact[] = [
  { name: "Alex Kim", id: "alex" },
  { name: "Jordan Lee", id: "jordan" },
  { name: "Maya Chen", id: "maya" },
  { name: "Riley Park", id: "riley" },
  { name: "Dev Patel" },
  { name: "Lena Ortiz" },
  { name: "Mom" },
];
