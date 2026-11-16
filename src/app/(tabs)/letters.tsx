// Letters › Received: where every letter waits until it's time. Part of the simple task.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBar } from "@/components/AppBar";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Dropdown } from "@/components/Dropdown";
import { Stampy } from "@/components/Stampy";
import { SwipeToDeleteRow } from "@/components/SwipeToDeleteRow";
import { Letter, shortDate, statusLine } from "@/data/letters";
import { useLetters } from "@/state/LettersContext";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

const SORTS = ["Newest", "Oldest"] as const;
type Sort = (typeof SORTS)[number];

export default function LettersScreen() {
  const { letters, deleteLetter } = useLetters();
  const [view, setView] = useState<"Received" | "Sent">("Received");
  const [person, setPerson] = useState("All people");
  const [sort, setSort] = useState<Sort>("Newest");
  const [pendingDelete, setPendingDelete] = useState<Letter | null>(null);

  const people = useMemo(() => ["All people", ...Array.from(new Set(letters.map((l) => l.from)))], [letters]);

  const shown = useMemo(() => {
    const filtered = person === "All people" ? letters : letters.filter((l) => l.from === person);
    return [...filtered].sort((a, b) =>
      sort === "Newest" ? b.receivedAt.localeCompare(a.receivedAt) : a.receivedAt.localeCompare(b.receivedAt),
    );
  }, [letters, person, sort]);

  const openLetter = (letter: Letter) => {
    if (letter.status === "locked") {
      Alert.alert("Still sealed", `${letter.from} set this to open when ${letter.openWhen}. Stampy will let you know when it's time.`);
      return;
    }
    if (letter.status === "ready") router.push({ pathname: "/letter/[id]", params: { id: letter.id } });
    else router.push({ pathname: "/letter/[id]/listen", params: { id: letter.id } });
  };

  const showHelp = () =>
    Alert.alert(
      "How Letters work",
      "Friends send letters that stay sealed until a date or a feeling they picked. When one is ready, Stampy brings it to you. Swipe left on a letter to delete it.",
    );

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <StatusBar style="dark" />
      <AppBar
        title="Letters"
        right={
          <Pressable onPress={showHelp} hitSlop={12} accessibilityRole="button" accessibilityLabel="Help">
            <Ionicons name="help-circle-outline" size={26} color={colors.textPrimary} />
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

      {view === "Sent" ? (
        <View style={styles.empty}>
          <Stampy pose="sleeping" size={150} />
          <Text style={styles.hand}>Nothing sent yet.</Text>
          <Text style={styles.emptyMsg}>Letters you send will show up here. Sending comes in the next sprint.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
          <View style={styles.filters}>
            <Dropdown label="Person" value={person} options={people} onChange={setPerson} />
            <Dropdown label="Sort by" value={sort} options={SORTS} onChange={setSort} />
          </View>

          {shown.length === 0 ? (
            <View style={styles.empty}>
              <Stampy pose="sleeping" size={150} />
              <Text style={styles.hand}>Nothing new yet.</Text>
              <Text style={styles.emptyMsg}>
                No new letters. When a friend sends you one, it waits here until you open it.
              </Text>
            </View>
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

      <Pressable
        style={({ pressed }) => [styles.fab, shadows.raised, pressed && { opacity: 0.9 }]}
        onPress={() => Alert.alert("Coming soon", "Writing a new letter is the moderate task, coming in the next sprint.")}
        accessibilityRole="button"
        accessibilityLabel="New letter"
      >
        <Ionicons name="add" size={28} color={colors.textOnAction} />
      </Pressable>

      <ConfirmDialog
        visible={!!pendingDelete}
        title="Delete this letter?"
        message="It will be removed from Open When for good. You can't get it back."
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteLetter(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </SafeAreaView>
  );
}

function LetterRow({ letter, onPress }: { letter: Letter; onPress: () => void }) {
  const unread = letter.status !== "opened";
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.bgSunken }]}
      accessibilityRole="button"
      accessibilityLabel={`${letter.from}, ${statusLine(letter)}, ${shortDate(letter.receivedAt)}${unread ? ", unopened" : ""}`}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{letter.initials}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={styles.rowTop}>
          <Text style={styles.name}>{letter.from}</Text>
          <Text style={styles.date}>{shortDate(letter.receivedAt)}</Text>
        </View>
        <View style={styles.rowTop}>
          <Text style={styles.sub} numberOfLines={1}>
            {statusLine(letter)}
          </Text>
          {unread && <View style={styles.dot} />}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgCanvas },
  segment: { flexDirection: "row", marginHorizontal: spacing.lg, marginTop: spacing.md, gap: 9 },
  segmentItem: { flex: 1, height: 44, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  segmentActive: { backgroundColor: colors.actionSoft },
  filters: { flexDirection: "row", gap: spacing.sm, paddingHorizontal: spacing.lg, marginTop: spacing.md },
  list: { marginTop: spacing.md, marginHorizontal: spacing.lg },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accentPistachio,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { ...type.labelSmall, color: colors.textPrimary },
  rowTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: spacing.xs },
  name: { ...type.h3, fontSize: 16, color: colors.textPrimary },
  date: { ...type.caption, color: colors.textSecondary },
  sub: { ...type.body, color: colors.textSecondary, flex: 1 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.actionPrimary },
  hint: { ...type.caption, color: colors.textSecondary, textAlign: "center", marginTop: spacing.md },
  empty: { alignItems: "center", paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.xs },
  hand: { ...type.hand, color: colors.textAccent },
  emptyMsg: { ...type.body, color: colors.textPrimary, textAlign: "center" },
  fab: {
    position: "absolute",
    right: spacing.lg,
    bottom: spacing.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.actionPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
});
