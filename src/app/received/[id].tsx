// A collection a friend sent you: every letter in it, opened or still sealed, in one place.
// Reached from the "Part of …" tag on a received letter (Letters › Received, or the letter itself).
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { EmptyState } from "@/components/EmptyState";
import { StampyLine } from "@/components/StampyLine";
import { Toast } from "@/components/Toast";
import { getFriend } from "@/data/compose";
import { getReceivedCollection, letterTitle, receivedStatus } from "@/data/letters";
import { useLetters } from "@/state/LettersContext";
import { useOpenReceived } from "@/state/useOpenReceived";
import { colors, radius, spacing, type } from "@/theme/tokens";

export default function ReceivedCollectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { letters, notice } = useLetters();
  const { open, lockedDialog } = useOpenReceived(true);
  const collection = getReceivedCollection(id);
  if (!collection) return null;

  const friend = getFriend(collection.fromId);
  const inside = letters.filter((l) => l.collectionId === collection.id);
  const opened = inside.filter((l) => l.status === "opened").length;
  const count = `${inside.length} ${inside.length === 1 ? "LETTER" : "LETTERS"}`;

  return (
    <ComposeScaffold
      title="Collection"
      overlay={<Toast message={notice} />}
      bottom={
        inside.length > 0 ? (
          <StampyLine text={`${collection.from} packed these just for you.`} pose="love" />
        ) : undefined
      }
      footer={<Button label="Done" onPress={() => router.back()} />}
    >
      <View style={styles.from}>
        <Avatar initials={friend?.initials ?? collection.from.slice(0, 2).toUpperCase()} source={friend?.avatar} size={40} />
        <Text style={styles.fromText}>From {collection.from}</Text>
      </View>
      <Text style={styles.title} accessibilityRole="header" numberOfLines={3}>
        {collection.name}
      </Text>

      {inside.length === 0 ? (
        <EmptyState title="No letters left" message={`You’ve deleted every letter ${collection.from} put in this collection.`} />
      ) : (
        <>
          <Text style={styles.overline}>
            {count} · {opened} OPENED
          </Text>
          <View style={{ gap: spacing.xs }}>
            {inside.map((l) => (
              <Pressable
                key={l.id}
                onPress={() => open(l)}
                accessibilityRole="button"
                accessibilityLabel={`${letterTitle(l)}. ${receivedStatus(l)}`}
                style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.bgSunken }]}
              >
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.rowTitle} numberOfLines={2}>
                    {letterTitle(l)}
                  </Text>
                  <View style={styles.status}>
                    {l.status === "locked" && (
                      <Ionicons name="lock-closed-outline" size={13} color={colors.textSecondary} accessible={false} />
                    )}
                    <Text style={[styles.statusText, l.status === "ready" && { color: colors.textLink }]}>{receivedStatus(l)}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} accessible={false} />
              </Pressable>
            ))}
          </View>
        </>
      )}

      {lockedDialog}
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  from: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.sm },
  fromText: { ...type.hand, fontSize: 24, lineHeight: 28, color: colors.textPrimary },
  title: { ...type.h2, color: colors.textPrimary },
  overline: { ...type.overline, color: colors.textAccent, marginTop: spacing.md, marginBottom: spacing.xs },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.lg,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.xs,
  },
  rowTitle: { ...type.body, fontSize: 16, fontFamily: type.labelSmall.fontFamily, color: colors.textPrimary },
  status: { flexDirection: "row", alignItems: "center", gap: spacing.xxs, marginTop: 2 },
  statusText: { ...type.caption, color: colors.textSecondary },
});
