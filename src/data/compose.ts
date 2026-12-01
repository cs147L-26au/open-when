// Data for the moderate task: sending an "open when" letter to a friend.
// Hard-coded for the hi-fi prototype (no backend yet), same as data/letters.ts.
import type { LetterKind } from "@/data/letters";

/** "Wizard of Oz": the prototype always thinks today is the user's first day (Mon, Nov 16, 2026). */
export const PROTOTYPE_TODAY = "2026-11-16";

export type Friend = {
  id: string;
  name: string;
  /** Shown as @username; also what Add friend searches. */
  username: string;
  initials: string;
  /** Pronoun forms used in copy like "Opens when Maya's ring senses she's stressed". */
  subject: "she" | "he" | "they";
  object: "her" | "him" | "them";
  possessive: "her" | "his" | "their";
};

/**
 * Everyone on Open When the prototype knows about. Who's actually your friend lives in
 * FriendsContext (see INITIAL_FRIEND_IDS in data/friends.ts); getFriend still finds people
 * you've removed so letters you already exchanged keep their names.
 */
export const PEOPLE: Friend[] = [
  { id: "maya", name: "Maya", username: "maya", initials: "MA", subject: "she", object: "her", possessive: "her" },
  { id: "pri", name: "Pri", username: "pri", initials: "PR", subject: "she", object: "her", possessive: "her" },
  { id: "brian", name: "Brian", username: "brian", initials: "BR", subject: "he", object: "him", possessive: "his" },
  { id: "sammy", name: "Sammy", username: "sammy", initials: "SA", subject: "they", object: "them", possessive: "their" },
  { id: "alex", name: "Alex", username: "alex", initials: "AL", subject: "they", object: "them", possessive: "their" },
  { id: "jordan", name: "Jordan", username: "jordan", initials: "JO", subject: "they", object: "them", possessive: "their" },
];

export function getFriend(id: string | undefined): Friend | undefined {
  return PEOPLE.find((f) => f.id === id);
}

export const MOODS = ["stressed", "sad", "lonely", "happy", "calm"] as const;
export type Mood = (typeof MOODS)[number];

/**
 * When a letter unlocks. Date letters open at `time` ("HH:MM", 24-hour) in the recipient's
 * time zone; letters made before times existed have none and open at DEFAULT_TIME.
 */
export type OpenWhen = { type: "date"; date: string; time?: string } | { type: "mood"; mood: Mood };

export const DEFAULT_TIME = "09:00";

/** One continuous take. "Add to recording" appends another segment; playback runs them in order. */
export type VoiceSegment = {
  /** File recorded with expo-audio. Missing when the recording was simulated. */
  uri?: string;
  seconds: number;
};

export type VoiceNote = {
  segments: VoiceSegment[];
  /** Total length of all segments. */
  seconds: number;
  /** What was said. Filled in live by speech recognition, or typed by the sender. */
  transcript: string;
  /** False when this build couldn't transcribe (Expo Go), so the review screen can explain. */
  transcribed: boolean;
  /** When this version was saved. Changes on every redo or add, so players reload the new audio. */
  recordedAt?: number;
};

/** A photo taken with the camera or picked from the camera roll (local file URI). */
export type PhotoChoice = { uri: string; width?: number; height?: number };

/** Everything the composer collects. Drafts and the in-progress letter share this shape. */
export type ComposeDraft = {
  toId?: string;
  openWhen?: OpenWhen;
  kind?: LetterKind;
  text: string;
  voice?: VoiceNote;
  photo?: PhotoChoice;
};

export type SavedDraft = ComposeDraft & { id: string; savedAt: string; createdAt: number };

export type SentLetter = {
  id: string;
  toId: string;
  openWhen: OpenWhen;
  kind: LetterKind;
  text?: string;
  voice?: VoiceNote;
  photo?: PhotoChoice;
  sentAt: string;
  /** Exact moment it was sent (ms). Breaks ties between letters sent on the same day when sorting. */
  createdAt?: number;
  /** Set once the friend has opened it. Opened letters can't be edited or deleted. */
  openedAt?: string;
  /** Overrides the generated "open when" wording, for seeded letters. */
  label?: string;
};

export const INITIAL_SENT: SentLetter[] = [
  // Seeded so Sent has something to sort and filter before the tester sends their own.
  {
    id: "to-brian-miss-home",
    toId: "brian",
    openWhen: { type: "mood", mood: "lonely" },
    label: "When you miss home",
    kind: "text",
    text: "Remember the night we got lost driving back from the lake? Call me. I'll tell it wrong on purpose.",
    sentAt: "2026-10-20",
    createdAt: Date.UTC(2026, 9, 20, 17),
    openedAt: "2026-10-28",
  },
];

export const TEXT_LIMIT = 2000;
export const VOICE_LIMIT_SECONDS = 180;

// ---------- Dates ----------
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function fromISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** "Fri, Nov 20" */
export function longDate(iso: string): string {
  const d = fromISO(iso);
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/** "09:00" → { hour: 9, minute: 0, pm: false } (12-hour clock parts). */
export function timeParts(time: string = DEFAULT_TIME): { hour: number; minute: number; pm: boolean } {
  const [h, m] = time.split(":").map(Number);
  return { hour: h % 12 || 12, minute: m, pm: h >= 12 };
}

/** 12-hour clock parts → "HH:MM" (24-hour). */
export function toTime(hour: number, minute: number, pm: boolean): string {
  const h = (hour % 12) + (pm ? 12 : 0);
  return `${String(h).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/** "18:30" → "6:30 PM" */
export function timeLabel(time: string = DEFAULT_TIME): string {
  const { hour, minute, pm } = timeParts(time);
  return `${hour}:${String(minute).padStart(2, "0")} ${pm ? "PM" : "AM"}`;
}

// ---------- Copy ----------
const be = (f: Friend) => (f.subject === "they" ? "they're" : `${f.subject}'s`);

/** Line under the Open when buttons: "Opens when Maya's ring senses she's stressed". */
export function openWhenSummary(friend: Friend, rule: OpenWhen): string {
  if (rule.type === "date") return `Opens ${longDate(rule.date)} at ${timeLabel(rule.time)} ${friend.possessive} time`;
  return `Opens when ${friend.name}'s ring senses ${be(friend)} ${rule.mood}`;
}

/** Short version under "To Maya" and on letter cards: "Opens Fri, Nov 20 · 6:30 PM" / "Opens when she's stressed". */
export function openWhenShort(friend: Friend, rule: OpenWhen, label?: string): string {
  if (label) return label;
  if (rule.type === "date") return `Opens ${longDate(rule.date)} · ${timeLabel(rule.time)}`;
  return `Opens when ${be(friend)} ${rule.mood}`;
}

/** Line on the Sealed and sent screen. */
export function openWhenSealed(friend: Friend, rule: OpenWhen): string {
  if (rule.type === "date") return `Opens ${longDate(rule.date)} · ${timeLabel(rule.time)} ${friend.possessive} time`;
  return `Opens when ${friend.possessive} ring senses ${be(friend)} ${rule.mood}`;
}

export function moodLabel(friend: Friend, mood: Mood): string {
  if (friend.subject === "they") return `They feel ${mood}`;
  return `${friend.subject === "she" ? "She" : "He"} feels ${mood}`;
}

export function hasContent(d: ComposeDraft): boolean {
  return !!(d.toId || d.openWhen || d.text.trim() || d.voice || d.photo);
}
