// Letters › Received: where every letter waits until it’s time (simple task).
// Letters › Sent: drafts and letters you’ve sent, with edit and delete (moderate task).
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActionSheet } from "@/components/ActionSheet";
import { AppBar } from "@/components/AppBar";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { EmptyState } from "@/components/EmptyState";
import { Dropdown } from "@/components/Dropdown";
import { InfoDialog } from "@/components/InfoDialog";
import { SwipeToDeleteRow } from "@/components/SwipeToDeleteRow";
import { Toast } from "@/components/Toast";
import { getFriend, openWhenShort, SavedDraft, SentLetter } from "@/data/compose";
import { getReceivedCollection, Letter, letterTitle, receivedStatus, shortDate, writtenStatus, writtenTitle } from "@/data/letters";
import { useCompose } from "@/state/ComposeContext";
import { useLetters } from "@/state/LettersContext";
import { useOpenReceived } from "@/state/useOpenReceived";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

const SORTS = ["Newest", "Oldest"] as const;
type Sort = (typeof SORTS)[number];

const RECEIVED_STATUSES = ["all", "ready", "locked", "opened"] as const;
type ReceivedStatus = (typeof RECEIVED_STATUSES)[number];
const SENT_STATUSES = ["all", "locked", "opened", "drafts"] as const;
type SentStatus = (typeof SENT_STATUSES)[number];
const RECEIVED_LABEL: Record<ReceivedStatus, string> = { all: "All letters", ready: "Ready to open", locked: "Locked", opened: "Opened" };
const SENT_LABEL: Record<SentStatus, string> = { all: "All letters", locked: "Locked", opened: "Opened", drafts: "Drafts" };
const receivedLabel = (s: ReceivedStatus) => RECEIVED_LABEL[s];
const sentLabel = (s: SentStatus) => SENT_LABEL[s];

// Newest first by date; letters from the same day fall back to the exact time they were sent.
function bySent(sort: Sort) {
  return (a: SentLetter, b: SentLetter) => {
    const diff = a.sentAt.localeCompare(b.sentAt) || (a.createdAt ?? 0) - (b.createdAt ?? 0);
    return sort === "Newest" ? -diff : diff;
  };
}

export default function LettersScreen() {
  const { letters, deleteLetter, sent, drafts, deleteSent, view, setView, highlightId, notice, showOnLetters } = useLetters();
  const { startNew, startEdit, resumeDraft } = useCompose();
  const [person, setPerson] = useState("All people");
  const [sort, setSort] = useState<Sort>("Newest");
  const [sentPerson, setSentPerson] = useState("All people");
  const [sentSort, setSentSort] = useState<Sort>("Newest");
  const [status, setStatus] = useState<ReceivedStatus>("all");
  const [sentStatus, setSentStatus] = useState<SentStatus>("all");
  const [pendingDelete, setPendingDelete] = useState<Letter | null>(null);
  const [pendingDeleteSent, setPendingDeleteSent] = useState<SentLetter | null>(null);
  const [sentOptions, setSentOptions] = useState<SentLetter | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  const people = useMemo(() => ["All people", ...Array.from(new Set(letters.map((l) => l.from)))], [letters]);
  // Drafts count too, so a draft to someone you haven’t sent to yet can still be filtered.
  const sentPeople = useMemo(
    () => [
      "All people",
      ...Array.from(new Set([...sent.map((l) => l.toId), ...drafts.map((d) => d.toId)].map((id) => getFriend(id)?.name).filter((n): n is string => !!n))),
    ],
    [sent, drafts],
  );

  // If the picked person’s last letter is deleted, they drop out of the list: go back to everyone
  // rather than leaving an empty inbox filtered by someone you can’t see.
  useEffect(() => {
    if (!people.includes(person)) setPerson("All people");
  }, [people, person]);
  useEffect(() => {
    if (!sentPeople.includes(sentPerson)) setSentPerson("All people");
  }, [sentPeople, sentPerson]);

  const sentForPerson = useMemo(
    () => (sentPerson === "All people" ? sent : sent.filter((l) => getFriend(l.toId)?.name === sentPerson)),
    [sent, sentPerson],
  );
  const draftsForPerson = useMemo(
    () => (sentPerson === "All people" ? drafts : drafts.filter((d) => getFriend(d.toId)?.name === sentPerson)),
    [drafts, sentPerson],
  );
  const shownSent = useMemo(() => {
    if (sentStatus === "drafts") return [];
    const filtered = sentForPerson.filter(
      (l) => sentStatus === "all" || (sentStatus === "opened" ? !!l.openedAt : !l.openedAt),
    );
    return [...filtered].sort(bySent(sentSort));
  }, [sentForPerson, sentStatus, sentSort]);
  const shownDrafts = useMemo(() => {
    if (sentStatus !== "all" && sentStatus !== "drafts") return [];
    const diff = (a: SavedDraft, b: SavedDraft) => a.createdAt - b.createdAt;
    return [...draftsForPerson].sort((a, b) => (sentSort === "Newest" ? -diff(a, b) : diff(a, b)));
  }, [draftsForPerson, sentStatus, sentSort]);

  const newLetter = () => {
    startNew();
    router.push("/compose");
  };

  const lettersForPerson = useMemo(
    () => (person === "All people" ? letters : letters.filter((l) => l.from === person)),
    [letters, person],
  );
  const shown = useMemo(() => {
    const filtered = lettersForPerson.filter((l) => status === "all" || l.status === status);
    return [...filtered].sort((a, b) =>
      sort === "Newest" ? b.receivedAt.localeCompare(a.receivedAt) : a.receivedAt.localeCompare(b.receivedAt),
    );
  }, [lettersForPerson, status, sort]);

  const { open: openLetter, lockedDialog } = useOpenReceived();

  const showHelp = () => setHelpOpen(true);

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <StatusBar style="dark" />
      <AppBar
        title="Letters"
        divider
        right={
          <Pressable onPress={showHelp} hitSlop={12} accessibilityRole="button" accessibilityLabel="Help">
            <Ionicons name="help-circle-outline" size={24} color={colors.iconDefault} />
          </Pressable>
        }
      />

      <View style={styles.segment} accessibilityRole="tablist">
        {(["Received", "Sent"] as const).map((v) => (
          <Pressable
            key={v}
            onPress={() => setView(v)}
            style={[styles.segmentItem, view === v && styles.segmentActive]}
            accessibilityRole="tab"
            accessibilityState={{ selected: view === v }}
          >
            <Text style={[type.button, { color: colors.textLink }]}>{v}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.body}>
        {view === "Sent" ? (
          <ScrollView contentContainerStyle={{ paddingBottom: spacing.lg }}>
            {sent.length + drafts.length === 0 ? (
              <EmptyState title="Nothing sent yet" message="Write your first letter. It stays sealed until the moment you pick." />
            ) : (
              <>
                <View style={styles.filters}>
                  <Dropdown
                    compact
                    label="Person"
                    value={sentPerson}
                    options={sentPeople}
                    onChange={setSentPerson}
                    active={sentPerson !== "All people"}
                  />
                  <Dropdown
                    compact
                    label="Status"
                    value={sentStatus}
                    options={SENT_STATUSES}
                    getLabel={sentLabel}
                    onChange={setSentStatus}
                    active={sentStatus !== "all"}
                  />
                  <Dropdown compact label="Sort by" value={sentSort} options={SORTS} onChange={setSentSort} />
                </View>
                <View style={styles.list}>
                  {shownDrafts.length > 0 && <Text style={styles.section}>DRAFTS</Text>}
                  {shownDrafts.map((d) => (
                    <DraftCard
                      key={d.id}
                      draft={d}
                      onPress={() => {
                        resumeDraft(d);
                        router.push("/compose");
                      }}
                    />
                  ))}
                  {sentStatus === "drafts" && shownDrafts.length === 0 && (
                    <Text style={styles.filterEmpty}>No drafts{sentPerson === "All people" ? "" : ` to ${sentPerson}`}.</Text>
                  )}
                  {sentStatus !== "drafts" && <Text style={styles.section}>SENT BY YOU</Text>}
                  {sentStatus === "drafts" ? null : shownSent.length === 0 ? (
                    <Text style={styles.filterEmpty}>
                      {sentStatus === "all"
                        ? `Nothing sent${sentPerson === "All people" ? "" : ` to ${sentPerson}`} yet.`
                        : `No ${sentStatus} letters${sentPerson === "All people" ? "" : ` to ${sentPerson}`}.`}
                    </Text>
                  ) : (
                    shownSent.map((l) => (
                      <SentCard
                        key={l.id}
                        letter={l}
                        highlighted={l.id === highlightId}
                        onPress={() => router.push({ pathname: "/sent/[id]", params: { id: l.id } })}
                        onOptions={() => setSentOptions(l)}
                      />
                    ))
                  )}
                </View>
              </>
            )}
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={{ paddingBottom: spacing.lg }}>
            <View style={styles.filters}>
              <Dropdown compact label="Person" value={person} options={people} onChange={setPerson} active={person !== "All people"} />
              <Dropdown
                compact
                label="Status"
                value={status}
                options={RECEIVED_STATUSES}
                getLabel={receivedLabel}
                onChange={setStatus}
                active={status !== "all"}
              />
              <Dropdown compact label="Sort by" value={sort} options={SORTS} onChange={setSort} />
            </View>

            {shown.length === 0 && lettersForPerson.length > 0 ? (
              <Text style={[styles.filterEmpty, { paddingHorizontal: spacing.lg, marginTop: spacing.md }]}>
                No {RECEIVED_LABEL[status].toLowerCase()} letters
                {person === "All people" ? "" : ` from ${person}`}.
              </Text>
            ) : shown.length === 0 ? (
              <EmptyState title="Nothing new yet" message="When a friend sends you a letter, it waits here until you open it." />
            ) : (
              <View style={styles.list}>
                {shown.map((letter) => (
                  <SwipeToDeleteRow
                    key={letter.id}
                    onDelete={() => setPendingDelete(letter)}
                    accessibilityLabel={`Letter from ${letter.from}`}
                  >
                    <LetterRow letter={letter} onPress={() => openLetter(letter)} />
                  </SwipeToDeleteRow>
                ))}
                <Text style={styles.hint}>Swipe left on a letter to delete it.</Text>
              </View>
            )}
          </ScrollView>
        )}

        <Toast message={notice} />
      </View>

      <View style={styles.footer}>
        <Button label="Write a letter" icon="add" onPress={newLetter} />
      </View>

      <ConfirmDialog
        visible={!!pendingDelete}
        title="Delete this letter?"
        message="It’s deleted from Open When for good. You can’t undo this."
        cancelLabel="Keep"
        destructive
        confirmLabel="Delete letter"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            deleteLetter(pendingDelete.id);
            showOnLetters({ notice: `Letter from ${pendingDelete.from} deleted` });
          }
          setPendingDelete(null);
        }}
      />

      <InfoDialog
        visible={helpOpen}
        overline="HOW IT WORKS"
        title="How Letters work"
        message={
          'Friends send letters that stay sealed until a date or a mood they picked. Date letters stay locked until their day. Mood letters arrive when your ring senses that mood, but you can open one early anytime. Swipe left on a letter to delete it.\n\nTap “Write a letter” to write your own. You can edit or delete a letter you sent until your friend opens it.'
        }
        onClose={() => setHelpOpen(false)}
      />
      {lockedDialog}

      <ActionSheet
        visible={!!sentOptions}
        caption={sentOptions ? `To ${getFriend(sentOptions.toId)?.name ?? "your friend"} · ${openWhenShort(sentOptions.openWhen, sentOptions.label)}` : undefined}
        onDismiss={() => setSentOptions(null)}
        actions={[
          {
            label: "Edit letter",
            onPress: () => {
              if (!sentOptions) return;
              startEdit(sentOptions);
              setSentOptions(null);
              router.push("/compose/edit");
            },
          },
          {
            label: "Delete letter",
            tone: "danger",
            onPress: () => {
              setPendingDeleteSent(sentOptions);
              setSentOptions(null);
            },
          },
          { label: "Cancel", onPress: () => setSentOptions(null) },
        ]}
      />

      <ConfirmDialog
        visible={!!pendingDeleteSent}
        title="Delete this letter?"
        message={`${getFriend(pendingDeleteSent?.toId)?.name ?? "Your friend"} won’t receive it, and it’ll be deleted from Open When for good. You can’t undo this.`}
        cancelLabel="Keep"
        destructive
        confirmLabel="Delete letter"
        onCancel={() => setPendingDeleteSent(null)}
        onConfirm={() => {
          if (pendingDeleteSent) {
            deleteSent(pendingDeleteSent.id);
            showOnLetters({ notice: `Letter to ${getFriend(pendingDeleteSent.toId)?.name ?? "your friend"} deleted` });
          }
          setPendingDeleteSent(null);
        }}
      />
    </SafeAreaView>
  );
}

function LetterRow({ letter, onPress }: { letter: Letter; onPress: () => void }) {
  const title = letterTitle(letter);
  const collection = getReceivedCollection(letter.collectionId);
  const status = receivedStatus(letter);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.bgSunken }]}
      accessibilityRole="button"
      accessibilityLabel={`${letter.from}. ${title}. ${status}. ${shortDate(letter.receivedAt)}${collection ? `. Part of ${collection.name}` : ""}`}
    >
      <Avatar initials={letter.initials} source={getFriend(letter.fromId)?.avatar} size={40} />
      <View style={styles.rowText}>
        <View style={styles.rowTop}>
          <Text style={styles.name} numberOfLines={1}>{letter.from}</Text>
          <Text style={styles.date}>{shortDate(letter.receivedAt)}</Text>
        </View>
        {/* The whole "When…" line wraps, so you always know what a letter is for before opening it. */}
        <Text style={styles.sub}>{title}</Text>
        <View style={styles.meta}>
          <View style={styles.letterStatus}>
            {letter.status === "locked" && (
              <Ionicons name="lock-closed-outline" size={13} color={colors.textSecondary} accessible={false} />
            )}
            <Text style={[styles.statusLabel, letter.status === "ready" && { color: colors.textLink }]}>{status}</Text>
          </View>
          {/* Letters that came in a collection say so, and the tag opens the whole bundle. */}
          {collection && (
            <Pressable
              onPress={() => router.push({ pathname: "/received/[id]", params: { id: collection.id } })}
              accessibilityRole="button"
              accessibilityLabel={`Part of ${collection.name}. See all letters in this collection`}
              hitSlop={6}
              style={({ pressed }) => [styles.collectionTag, pressed && { opacity: 0.7 }]}
            >
              <Ionicons name="folder-open-outline" size={13} color={colors.textLink} accessible={false} />
              <Text style={styles.collectionTagText} numberOfLines={1}>
                {collection.name}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </Pressable>
  );
}

function SentCard({
  letter,
  highlighted,
  onPress,
  onOptions,
}: {
  letter: SentLetter;
  highlighted: boolean;
  onPress: () => void;
  onOptions: () => void;
}) {
  const friend = getFriend(letter.toId);
  if (!friend) return null;
  const when = openWhenShort(letter.openWhen, letter.label);
  // Same shape as a received row: who, the "open when" title, then its status.
  const title = writtenTitle(letter.openWhen, letter.label);
  const status = writtenStatus(letter.openWhen, letter.openedAt, letter.label);
  return (
    <View style={[styles.card, shadows.soft, highlighted && styles.cardHighlight]}>
      <Pressable
        onPress={onPress}
        style={{ flex: 1, paddingVertical: spacing.sm }}
        accessibilityRole="button"
        accessibilityLabel={`To ${friend.name}. ${title}. ${status}`}
      >
        <Text style={styles.name}>To {friend.name}</Text>
        <Text style={styles.sub} numberOfLines={2}>
          {title}
        </Text>
        <View style={[styles.letterStatus, { marginTop: spacing.xxs }]}>
          {!letter.openedAt && (
            <Ionicons name="lock-closed-outline" size={13} color={colors.textSecondary} accessible={false} />
          )}
          <Text style={styles.statusLabel}>{status}</Text>
        </View>
      </Pressable>
      {!letter.openedAt && (
        <Pressable
          onPress={onOptions}
          accessibilityRole="button"
          accessibilityLabel={`Letter options: to ${friend.name}, ${when}`}
          accessibilityHint="Edit or delete this letter"
          style={({ pressed }) => [styles.cardAction, pressed && { backgroundColor: colors.bgSunken }]}
        >
          <Ionicons name="ellipsis-horizontal" size={24} color={colors.iconDefault} accessible={false} />
        </Pressable>
      )}
    </View>
  );
}

function DraftCard({ draft, onPress }: { draft: SavedDraft; onPress: () => void }) {
  const friend = getFriend(draft.toId);
  const when = friend && draft.openWhen ? openWhenShort(draft.openWhen) : "No open time yet";
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, styles.draft, pressed && { backgroundColor: colors.bgSunken }]}
      accessibilityRole="button"
      accessibilityLabel={`Draft to ${friend?.name ?? "no one yet"}. ${when}. Tap to keep writing.`}
    >
      <View style={{ flex: 1, paddingVertical: spacing.sm }}>
        <Text style={styles.name}>To {friend?.name ?? "…"}</Text>
        <Text style={styles.cardSub}>Draft · {when}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgCanvas },
  body: { flex: 1 },
  segment: { flexDirection: "row", marginHorizontal: spacing.lg, marginTop: spacing.md, gap: spacing.xs },
  segmentItem: { flex: 1, height: 44, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  segmentActive: { backgroundColor: colors.actionSoft },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs, paddingHorizontal: spacing.lg, marginTop: spacing.sm },
  list: { marginTop: spacing.md, marginHorizontal: spacing.lg },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingRight: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
  },
  rowText: { flex: 1, minWidth: 0 },
  rowTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: spacing.xs },
  name: { ...type.h3, fontSize: 16, color: colors.textPrimary, flexShrink: 1 },
  date: { ...type.caption, color: colors.textSecondary, flexShrink: 0, minWidth: 48, textAlign: "right" },
  sub: { ...type.body, color: colors.textSecondary, marginTop: 1 },
  meta: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.xs, marginTop: spacing.xxs },
  letterStatus: { flexDirection: "row", alignItems: "center", gap: spacing.xxs, flexShrink: 0 },
  statusLabel: { ...type.caption, color: colors.textSecondary },
  collectionTag: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    maxWidth: "100%",
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radius.full,
    backgroundColor: colors.actionSoft,
  },
  collectionTagText: { ...type.caption, color: colors.textLink, flexShrink: 1 },
  hint: { ...type.caption, color: colors.textSecondary, textAlign: "center", marginTop: spacing.md },
  filterEmpty: { ...type.body, color: colors.textSecondary, paddingVertical: spacing.sm },
  section: { ...type.overline, color: colors.textAccent, marginTop: spacing.xs, marginBottom: spacing.xs },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xxs,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  cardHighlight: { backgroundColor: colors.accentChestnutSoft, borderColor: colors.borderAccent },
  draft: { borderStyle: "dashed", paddingRight: spacing.sm },
  cardSub: { ...type.labelSmall, fontFamily: type.caption.fontFamily, color: colors.textSecondary, marginTop: 2 },
  cardAction: { width: 44, height: 44, borderRadius: radius.full, alignItems: "center", justifyContent: "center" },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.md },
});
