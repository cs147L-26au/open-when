// Data for the complex task: build and send a collection of "open when" messages
// (Figma "Complex task: build and send a collection"). Hard-coded like the other data files.
import { Friend, fromISO, OpenWhen, PhotoChoice, PROTOTYPE_TODAY, timeLabel, VoiceNote } from "@/data/compose";
import type { LetterKind } from "@/data/letters";

/** One message inside a collection. It goes to the collection's recipient. */
export type CollectionMessage = {
  id: string;
  openWhen: OpenWhen;
  kind: LetterKind;
  text?: string;
  voice?: VoiceNote;
  photo?: PhotoChoice;
  createdAt: number;
  /** Set once the friend has opened it. Opened messages can't be edited or deleted. */
  openedAt?: string;
};

export type Collection = {
  id: string;
  toId: string;
  name: string;
  messages: CollectionMessage[];
  createdAt: number;
  /** Set when the collection is sent. Until then it's a draft only you can see. */
  sentAt?: string;
};

// Seeded so the Collections tab matches the Figma before the tester makes their own.
export const INITIAL_COLLECTIONS: Collection[] = [
  {
    id: "sammy-home",
    toId: "sammy",
    name: "Home",
    sentAt: "2026-10-30",
    createdAt: Date.UTC(2026, 9, 30, 17),
    messages: [
      {
        id: "sammy-home-1",
        openWhen: { type: "mood", mood: "lonely" },
        kind: "text",
        text: "Remember the porch at midnight? Go find somewhere with a view and call me. I'll pick up.",
        createdAt: Date.UTC(2026, 9, 30, 17, 1),
      },
      {
        id: "sammy-home-2",
        openWhen: { type: "date", date: "2026-12-24" },
        kind: "text",
        text: "Happy Christmas Eve! Mom already asked if you're eating enough. Save me a cookie.",
        createdAt: Date.UTC(2026, 9, 30, 17, 2),
      },
      {
        id: "sammy-home-3",
        openWhen: { type: "mood", mood: "sad" },
        kind: "text",
        text: "Bad days end. This one will too. Put on our song and text me the first line.",
        createdAt: Date.UTC(2026, 9, 30, 17, 3),
      },
    ],
  },
  {
    id: "brian-support",
    toId: "brian",
    name: "Support",
    sentAt: "2026-10-22",
    createdAt: Date.UTC(2026, 9, 22, 17),
    messages: [
      {
        id: "brian-support-1",
        openWhen: { type: "mood", mood: "stressed" },
        kind: "text",
        text: "Breathe. You've done harder things than this, and I watched you do them.",
        createdAt: Date.UTC(2026, 9, 22, 17, 1),
      },
      {
        id: "brian-support-2",
        openWhen: { type: "date", date: "2026-12-05" },
        kind: "text",
        text: "Finals week! Close the laptop for ten minutes and go get a real dinner. Proud of you.",
        createdAt: Date.UTC(2026, 9, 22, 17, 2),
      },
    ],
  },
];

// ---------- Copy ----------
const KIND_LABEL: Record<LetterKind, string> = { text: "Text", voice: "Voice", photo: "Photo" };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_MS = 24 * 60 * 60 * 1000;

/** "1 message" / "3 messages" */
export function messageCount(n: number): string {
  return n === 1 ? "1 message" : `${n} messages`;
}

/** Status line on a Collections card: "Draft · No messages yet", "Sent · 3 messages". */
export function cardStatus(c: Collection): string {
  const n = c.messages.length;
  if (c.sentAt) return `Sent · ${n ? messageCount(n) : "no messages"}`;
  return `Draft · ${n ? messageCount(n) : "No messages yet"}`;
}

/** Overline under the collection title: "NO MESSAGES YET", "1 MESSAGE", "SENT · 1 MESSAGE". */
export function collectionOverline(c: Collection): string {
  const n = c.messages.length;
  if (c.sentAt) return `SENT · ${n ? messageCount(n).toUpperCase() : "NO MESSAGES"}`;
  return n ? messageCount(n).toUpperCase() : "NO MESSAGES YET";
}

function mmss(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** First line of a message row: the quoted text or transcript, or what kind of message it is. */
export function messagePreview(m: CollectionMessage): string {
  if (m.kind === "text" && m.text) return `“${m.text}”`;
  if (m.kind === "voice" && m.voice) return m.voice.transcript ? `“${m.voice.transcript}”` : `Voice message · ${mmss(m.voice.seconds)}`;
  return "Photo";
}

/** "opens in 4 days (Nov 20, 6:30 PM)", "opens tomorrow (Nov 17, 9:00 AM)", "opens when she's stressed". */
export function opensIn(friend: Friend, rule: OpenWhen): string {
  if (rule.type === "mood") {
    const be = friend.subject === "they" ? "they're" : `${friend.subject}'s`;
    return `opens when ${be} ${rule.mood}`;
  }
  const d = fromISO(rule.date);
  const days = Math.round((d.getTime() - fromISO(PROTOTYPE_TODAY).getTime()) / DAY_MS);
  const day = `${MONTHS[d.getMonth()]} ${d.getDate()}`;
  if (days <= 0) return `opened ${day}`;
  const when = `${day}, ${timeLabel(rule.time)}`;
  if (days === 1) return `opens tomorrow (${when})`;
  return `opens in ${days} days (${when})`;
}

/** Second line of a message row: "Text · opens in 4 days (Nov 20)", or "Text · opened" once it has been. */
export function messageDetail(friend: Friend, m: CollectionMessage): string {
  return `${KIND_LABEL[m.kind]} · ${m.openedAt ? "opened" : opensIn(friend, m.openWhen)}`;
}
