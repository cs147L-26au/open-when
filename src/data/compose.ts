// Data for the moderate task: sending an "open when" letter to a friend.
// Hard-coded for the hi-fi prototype (no backend yet), same as data/letters.ts.
import type { LetterKind } from "@/data/letters";

/** "Wizard of Oz": the prototype always thinks today is the user's first day (Mon, Nov 16, 2026). */
export const PROTOTYPE_TODAY = "2026-11-16";

export type Friend = {
  id: string;
  name: string;
  initials: string;
  /** Pronoun forms used in copy like "Opens when Maya's ring senses she's stressed". */
  subject: "she" | "he" | "they";
  object: "her" | "him" | "them";
  possessive: "her" | "his" | "their";
};

export const FRIENDS: Friend[] = [
  { id: "maya", name: "Maya", initials: "MA", subject: "she", object: "her", possessive: "her" },
  { id: "brian", name: "Brian", initials: "BR", subject: "he", object: "him", possessive: "his" },
  { id: "sammy", name: "Sammy", initials: "SA", subject: "they", object: "them", possessive: "their" },
  { id: "pri", name: "Pri", initials: "PR", subject: "she", object: "her", possessive: "her" },
  { id: "alex", name: "Alex", initials: "AL", subject: "they", object: "them", possessive: "their" },
];

export function getFriend(id: string | undefined): Friend | undefined {
  return FRIENDS.find((f) => f.id === id);
}

export const MOODS = ["stressed", "sad", "lonely", "happy", "calm"] as const;
export type Mood = (typeof MOODS)[number];

export type OpenWhen = { type: "date"; date: string } | { type: "mood"; mood: Mood };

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
  transcript: string;
};

/** Index into the built-in sample photos (see components/SamplePhoto). */
export type PhotoChoice = { sample: number };

/** Everything the composer collects. Drafts and the in-progress letter share this shape. */
export type ComposeDraft = {
  toId?: string;
  openWhen?: OpenWhen;
  kind?: LetterKind;
  text: string;
  voice?: VoiceNote;
  photo?: PhotoChoice;
};

export type SavedDraft = ComposeDraft & { id: string; savedAt: string };

export type SentLetter = {
  id: string;
  toId: string;
  openWhen: OpenWhen;
  kind: LetterKind;
  text?: string;
  voice?: VoiceNote;
  photo?: PhotoChoice;
  sentAt: string;
  /** Set once the friend has opened it. Opened letters can't be edited or deleted. */
  openedAt?: string;
  /** Overrides the generated "open when" wording, for seeded letters. */
  label?: string;
};

export const INITIAL_SENT: SentLetter[] = [
  {
    id: "to-brian-miss-home",
    toId: "brian",
    openWhen: { type: "mood", mood: "lonely" },
    label: "When you miss home",
    kind: "text",
    text: "Remember the night we got lost driving back from the lake? Call me. I'll tell it wrong on purpose.",
    sentAt: "2026-10-20",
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

// ---------- Copy ----------
const be = (f: Friend) => (f.subject === "they" ? "they're" : `${f.subject}'s`);

/** Line under the Open when buttons: "Opens when Maya's ring senses she's stressed". */
export function openWhenSummary(friend: Friend, rule: OpenWhen): string {
  if (rule.type === "date") return `Opens ${longDate(rule.date)} at 9:00 AM ${friend.possessive} time`;
  return `Opens when ${friend.name}'s ring senses ${be(friend)} ${rule.mood}`;
}

/** Short version under "To Maya" and on letter cards: "Opens Fri, Nov 20" / "Opens when she's stressed". */
export function openWhenShort(friend: Friend, rule: OpenWhen, label?: string): string {
  if (label) return label;
  if (rule.type === "date") return `Opens ${longDate(rule.date)}`;
  return `Opens when ${be(friend)} ${rule.mood}`;
}

/** Line on the Sealed and sent screen. */
export function openWhenSealed(friend: Friend, rule: OpenWhen): string {
  if (rule.type === "date") return `Opens ${longDate(rule.date)} · 9:00 AM ${friend.possessive} time`;
  return `Opens when ${friend.possessive} ring senses ${be(friend)} ${rule.mood}`;
}

export function moodLabel(friend: Friend, mood: Mood): string {
  if (friend.subject === "they") return `They feel ${mood}`;
  return `${friend.subject === "she" ? "She" : "He"} feels ${mood}`;
}

/** Wizard-of-Oz transcript for voice notes; testers can edit it. */
export function sampleTranscript(friend: Friend): string {
  return `Hey ${friend.name}, it's me. I know this first week feels huge. Take a breath, grab a coffee, and call me when you can. I want to hear everything.`;
}

/** Line added to the sample transcript when someone adds to a recording. */
export const ADDED_TRANSCRIPT = "Oh, and one more thing: I'm so proud of you.";

export function hasContent(d: ComposeDraft): boolean {
  return !!(d.toId || d.openWhen || d.text.trim() || d.voice || d.photo);
}
