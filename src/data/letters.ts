// Hard-coded letters for the hi-fi prototype (no backend yet).
// "Wizard of Oz" note: Pri's letter is already unlocked because "today" is the user's first day.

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
  /** How the sender's choice is described on the listen screen. */
  openWhenContext: string;
  /** ISO date the letter arrived, used for sorting. */
  receivedAt: string;
  status: LetterStatus;
  transcript?: string;
  /** Short line shown on the paper peeking out of the envelope. */
  peek?: string;
};

export const INITIAL_LETTERS: Letter[] = [
  {
    id: "pri-first-day",
    fromId: "pri",
    from: "Pri",
    initials: "PR",
    kind: "voice",
    openWhen: "your first day",
    openWhenContext: "Pri set this to open on your first day",
    receivedAt: "2026-11-16",
    status: "ready",
    peek: "Hey you. First day.",
    transcript:
      "Hey you. First day. You've been preparing for this since we were nineteen. Go get 'em. I'm right here if it gets too chaotic.",
  },
  {
    id: "brian-miss-home",
    fromId: "brian",
    from: "Brian",
    initials: "BR",
    kind: "text",
    openWhen: "you miss home",
    openWhenContext: "Brian set this to open when you miss home",
    receivedAt: "2026-10-26",
    status: "locked",
  },
  {
    id: "sammy-laugh",
    fromId: "sammy",
    from: "Sammy",
    initials: "SA",
    kind: "photo",
    openWhen: "you need a laugh",
    openWhenContext: "Sammy set this to open when you need a laugh",
    receivedAt: "2026-10-12",
    status: "locked",
  },
];

export const PRI_LETTER_ID = "pri-first-day";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function shortDate(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}`;
}

export function statusLine(letter: Letter): string {
  if (letter.status === "opened") return `${capitalize(letter.openWhen)} · opened`;
  if (letter.status === "ready") return `${capitalize(letter.openWhen)} · ready to open`;
  return `When ${letter.openWhen} · locked`;
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
