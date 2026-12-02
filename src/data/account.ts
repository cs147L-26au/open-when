// Data for the Settings flow (Figma "Settings · profile, preferences, and ring").
// Sign-in and ring pairing are simulated for this prototype.

export type Account = {
  displayName: string;
  username: string;
  photoUri?: string;
};

export type NotificationPrefs = {
  lettersReady: boolean;
  friendRequests: boolean;
};

export const INITIAL_ACCOUNT: Account = { displayName: "Jamie", username: "jamie" };

export const INITIAL_NOTIFICATIONS: NotificationPrefs = { lettersReady: true, friendRequests: true };

export function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.trim().slice(0, 2).toUpperCase() || "?";
}
