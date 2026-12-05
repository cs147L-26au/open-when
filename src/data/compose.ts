// Data for the moderate task: sending an "open when" letter to a friend.
// Hard-coded for the hi-fi prototype (no backend yet), same as data/letters.ts.
import type { LetterKind } from "@/data/letters";
import type { ImageSourcePropType } from "react-native";

/**
 * Today on this device, so the calendar, "opens in 4 days" and the seeded letters stay current
 * whenever the demo runs. "Wizard of Oz": today is always the user’s first day.
 */
export const PROTOTYPE_TODAY = toISO(new Date());

/** The date `days` from today ("2026-12-05"); negative for the past. Seeded data is relative to today. */
export function daysFromToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISO(d);
}

/** Midday on `days` from today (ms), for seeded createdAt timestamps. */
export function timeFromToday(days: number, hour = 12): number {
  const d = fromISO(daysFromToday(days));
  d.setHours(hour);
  return d.getTime();
}

export type Friend = {
  id: string;
  name: string;
  /** Shown as @username; also what Add friend searches. */
  username: string;
  initials: string;
  avatar?: ImageSourcePropType;
};

/** Pictures for the test accounts (profiles.avatar names one of these). */
const AVATARS: Record<string, ImageSourcePropType> = {
  maya: require("../../assets/avatars/maya.png"),
  pri: require("../../assets/avatars/pri.png"),
  brian: require("../../assets/avatars/brian.png"),
  sammy: require("../../assets/avatars/sammy.png"),
  alex: require("../../assets/avatars/alex.png"),
  jordan: require("../../assets/avatars/jordan.png"),
  riley: require("../../assets/avatars/riley.png"),
};

/** A row from the profiles table. */
export type Profile = { id: string; username: string; display_name: string; avatar: string | null };

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.trim().slice(0, 2).toUpperCase() || "?";
}

export function toFriend(p: Profile): Friend {
  return {
    id: p.id,
    name: p.display_name,
    username: p.username,
    initials: initialsOf(p.display_name),
    avatar: p.avatar ? AVATARS[p.avatar] : undefined,
  };
}

/**
 * Everyone on Open When the app knows about (every profile, loaded by FriendsContext after you
 * sign in). Who's actually your friend lives in FriendsContext; getFriend still finds people
 * you've removed so letters you already exchanged keep their names.
 */
export const PEOPLE: Friend[] = [];

export function setPeople(people: Friend[]) {
  PEOPLE.splice(0, PEOPLE.length, ...people);
}

export function getFriend(id: string | undefined): Friend | undefined {
  return PEOPLE.find((f) => f.id === id);
}

export const MOODS = ["stressed", "sad", "lonely", "happy", "calm"] as const;
export type Mood = (typeof MOODS)[number];

/**
 * When a letter unlocks. Date letters open at `time` ("HH:MM", 24-hour) in the recipient’s
 * time zone; letters made before times existed have none and open at DEFAULT_TIME.
 */
export type OpenWhen = { type: "date"; date: string; time?: string } | { type: "mood"; mood: Mood };

export const DEFAULT_TIME = "09:00";

/** One continuous take. "Add to recording" appends another segment; playback runs them in order. */
export type VoiceSegment = {
  /** File recorded with expo-audio (or a signed download link). Missing when the recording was simulated. */
  uri?: string;
  /** Where the file is saved in Supabase Storage, once the letter has been sent. */
  path?: string;
  seconds: number;
};

export type VoiceNote = {
  segments: VoiceSegment[];
  /** Total length of all segments. */
  seconds: number;
  /** What was said. Filled in live by speech recognition, or typed by the sender. */
  transcript: string;
  /** False when this build couldn’t transcribe (Expo Go), so the review screen can explain. */
  transcribed: boolean;
  /** When this version was saved. Changes on every redo or add, so players reload the new audio. */
  recordedAt?: number;
};

/** A photo taken with the camera or picked from the camera roll (local file URI). */
export type PhotoChoice = {
  uri: string;
  width?: number;
  height?: number;
  /** Where the file is saved in Supabase Storage, once the letter has been sent. */
  path?: string;
};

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
  /** Set once the friend has opened it. Opened letters can’t be edited or deleted. */
  openedAt?: string;
  /** Overrides the generated "open when" wording, for seeded letters. */
  label?: string;
};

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
// App-generated copy always uses they/them/their for every recipient.

/** Line under the Open when buttons: "Opens when Maya’s ring senses they’re stressed". */
export function openWhenSummary(friend: Friend, rule: OpenWhen): string {
  if (rule.type === "date") return `Opens ${longDate(rule.date)} at ${timeLabel(rule.time)} their time`;
  return `Opens when ${friend.name}’s ring senses they’re ${rule.mood}`;
}

/** Short version under "To Maya" and on letter cards: "Opens Fri, Nov 20 · 6:30 PM" / "Opens when they’re stressed". */
export function openWhenShort(rule: OpenWhen, label?: string): string {
  if (label) return label;
  if (rule.type === "date") return `Opens ${longDate(rule.date)} · ${timeLabel(rule.time)}`;
  return `Opens when they’re ${rule.mood}`;
}

/** Line on the Sealed and sent screen. */
export function openWhenSealed(rule: OpenWhen): string {
  if (rule.type === "date") return `Opens ${longDate(rule.date)} · ${timeLabel(rule.time)} their time`;
  return `Opens when their ring senses they’re ${rule.mood}`;
}

export function moodLabel(mood: Mood): string {
  return `They feel ${mood}`;
}

export function hasContent(d: ComposeDraft): boolean {
  return !!(d.toId || d.openWhen || d.text.trim() || d.voice || d.photo);
}
