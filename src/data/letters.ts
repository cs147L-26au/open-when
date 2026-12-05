// Letters friends sent you, as the Letters › Received screens show them. They're loaded from
// Supabase (letters and collections sent to you) by LettersContext; see receivedFromRows there.
import { longDate, OpenWhen, PhotoChoice, timeLabel, VoiceNote } from "@/data/compose";

export type LetterKind = "voice" | "text" | "photo";
export type LetterStatus = "ready" | "locked" | "opened";

export type Letter = {
  id: string;
  fromId: string;
  from: string;
  initials: string;
  kind: LetterKind;
  /** The condition the sender picked, e.g. "your first day" or "you miss home". */
  openWhen: string;
  /** How the sender’s choice is described on the listen screen. */
  openWhenContext: string;
  /** ISO date the letter arrived, used for sorting. */
  receivedAt: string;
  status: LetterStatus;
  transcript?: string;
  /** Short line shown on the paper peeking out of the envelope. */
  peek?: string;
  /** What a text letter says (voice letters use `transcript`). */
  text?: string;
  /**
   * Date letters unlock on this day and stay locked until then. Letters without one open on a
   * feeling or moment: Stampy brings them when the ring senses it, but you can open them early.
   */
  opensOn?: string;
  /** Set when the letter arrived as part of a friend’s collection (RECEIVED_COLLECTIONS). */
  collectionId?: string;
  /** The recording, for voice letters (segment uris are signed download links). */
  voice?: VoiceNote;
  /** The picture, for photo letters. */
  photo?: PhotoChoice;
  /** Exact moment it was written (ms), for ordering letters that arrived the same day. */
  createdAt?: number;
};

/** A bundle of letters a friend sent you together. Its letters live in INITIAL_LETTERS. */
export type ReceivedCollection = { id: string; fromId: string; from: string; name: string };

/** Collections friends sent you. Filled by LettersContext when your letters load. */
export const RECEIVED_COLLECTIONS: ReceivedCollection[] = [];

export function setReceivedCollections(list: ReceivedCollection[]) {
  RECEIVED_COLLECTIONS.splice(0, RECEIVED_COLLECTIONS.length, ...list);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function shortDate(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}`;
}

export function letterTitle(letter: Letter): string {
  return letter.openWhen.startsWith("you ") ? `When ${letter.openWhen}` : capitalize(letter.openWhen);
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Title for a letter you wrote (Sent tab, collection rows), matching how received letters lead with
 * their "open when" moment: "When you miss home", "When you’re stressed", "On Fri, Dec 18".
 */
export function writtenTitle(openWhen: OpenWhen, label?: string): string {
  if (label) return label;
  return openWhen.type === "mood" ? `When you’re ${openWhen.mood}` : `On ${longDate(openWhen.date)}`;
}

/**
 * Status under that title, worded like receivedStatus: "Opened Oct 30", "Locked · Dec 18", or "Locked".
 * When the title is already the date ("On Fri, Dec 18"), it gives the unlock time instead: "Locked · 9:00 AM".
 */
export function writtenStatus(openWhen: OpenWhen, openedAt?: string, label?: string): string {
  if (openedAt) return `Opened ${shortDate(openedAt)}`;
  if (openWhen.type === "mood") return "Locked";
  return label ? `Locked · ${shortDate(openWhen.date)}` : `Locked · ${timeLabel(openWhen.time)}`;
}

export function getReceivedCollection(id: string | undefined): ReceivedCollection | undefined {
  return RECEIVED_COLLECTIONS.find((c) => c.id === id);
}

/** Sealed until a set day: can’t be opened early. */
export function isDateLocked(letter: Letter): boolean {
  return letter.status === "locked" && !!letter.opensOn;
}

/** Status shown on a received letter: "Ready to open", "Opened", "Locked · Dec 26", or "Locked" (feeling letters). */
export function receivedStatus(letter: Letter): string {
  if (letter.status === "ready") return "Ready to open";
  if (letter.status === "opened") return "Opened";
  return letter.opensOn ? `Locked · ${shortDate(letter.opensOn)}` : "Locked";
}
