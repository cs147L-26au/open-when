// Hard-coded letters for the hi-fi prototype (no backend yet).
// "Wizard of Oz" note: Pri’s letter is already unlocked because "today" is the user’s first day.
import { daysFromToday, longDate, OpenWhen, timeLabel } from "@/data/compose";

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
};

/** A bundle of letters a friend sent you together. Its letters live in INITIAL_LETTERS. */
export type ReceivedCollection = { id: string; fromId: string; from: string; name: string };

export const RECEIVED_COLLECTIONS: ReceivedCollection[] = [
  { id: "maya-move", fromId: "maya", from: "Maya", name: "For your big move" },
];

export const INITIAL_LETTERS: Letter[] = [
  {
    id: "pri-first-day",
    fromId: "pri",
    from: "Pri",
    initials: "PR",
    kind: "voice",
    openWhen: "your first day",
    openWhenContext: "Pri set this to open on your first day",
    receivedAt: daysFromToday(0),
    opensOn: daysFromToday(0),
    status: "ready",
    peek: "Hey you. First day.",
    transcript:
      "Hey you. First day. You’ve been preparing for this since we were nineteen. Go get ’em. I’m right here if it gets too chaotic.",
  },
  // Maya’s collection for the move: one already opened, two still sealed.
  {
    id: "maya-move-boxes",
    fromId: "maya",
    from: "Maya",
    initials: "MA",
    kind: "text",
    openWhen: "you unpack the last box",
    openWhenContext: "Maya set this to open when you unpack the last box",
    receivedAt: daysFromToday(-6),
    status: "opened",
    collectionId: "maya-move",
    text: "Last box! Go stand in the middle of your new room and look around. You did that. Now order the good takeout, you’ve earned it.",
  },
  {
    id: "maya-move-lonely",
    fromId: "maya",
    from: "Maya",
    initials: "MA",
    kind: "text",
    openWhen: "you feel lonely in the new city",
    openWhenContext: "Maya set this to open when you feel lonely in the new city",
    receivedAt: daysFromToday(-6),
    status: "locked",
    collectionId: "maya-move",
    peek: "Okay, new-city-lonely is real.",
    text: "Okay, new-city-lonely is real and it’s allowed. Call me, even if it’s late. Then find one coffee shop and become a regular. That’s step one.",
  },
  {
    id: "maya-move-month",
    fromId: "maya",
    from: "Maya",
    initials: "MA",
    kind: "text",
    openWhen: "it’s been a month",
    openWhenContext: "Maya set this to open once it’s been a month",
    receivedAt: daysFromToday(-6),
    opensOn: daysFromToday(24),
    status: "locked",
    collectionId: "maya-move",
    peek: "One month!",
    text: "One month! Tell me three things you love about it there and one thing you miss about here. I’m keeping score.",
  },
  {
    id: "brian-miss-home",
    fromId: "brian",
    from: "Brian",
    initials: "BR",
    kind: "text",
    openWhen: "you miss home",
    openWhenContext: "Brian set this to open when you miss home",
    receivedAt: daysFromToday(-21),
    status: "locked",
    peek: "Remember the lake?",
    text: "Remember the night we got lost driving back from the lake? Call me. I’ll tell it wrong on purpose and you can correct me.",
  },
  {
    id: "sammy-laugh",
    fromId: "sammy",
    from: "Sammy",
    initials: "SA",
    kind: "text",
    openWhen: "you need a laugh",
    openWhenContext: "Sammy set this to open when you need a laugh",
    receivedAt: daysFromToday(-35),
    status: "locked",
    peek: "Okay. Deep breath.",
    text: "Okay. Deep breath. Picture me trying to parallel park at the farmers market while the whole line watched. Twenty minutes. You’re welcome.",
  },
];

export const PRI_LETTER_ID = "pri-first-day";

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
