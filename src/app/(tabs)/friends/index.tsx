// Friends – your people (and "Friends – first visit" when the list is empty).
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { EmptyState } from "@/components/EmptyState";
import { Toast } from "@/components/Toast";
import { useFriends } from "@/state/FriendsContext";
import { useLetters } from "@/state/LettersContext";
import { colors, radius, spacing, type } from "@/theme/tokens";

export default function FriendsScreen() {
  const { friends, incoming } = useFriends();
  const { notice } = useLetters();

  return (
    <ComposeScaffold
      title="Friends"
      onBack={null}
      inTabs
      overlay={<Toast message={notice} />}
      right={
        <Pressable onPress={() => router.push("/friends/add")} accessibilityRole="button" accessibilityLabel="Add friend" style={styles.headerAction}>
          <Ionicons name="person-add-outline" size={24} color={colors.iconDefault} />
        </Pressable>
      }
    >
      <Pressable
        onPress={() => router.push("/friends/requests")}
        accessibilityRole="button"
        accessibilityLabel={`Friend requests${incoming.length ? `, ${incoming.length} pending` : ""}`}
        style={({ pressed }) => [styles.requests, pressed && { backgroundColor: colors.bgSunken }]}
      >
        <Ionicons name="people-outline" size={24} color={colors.textLink} />
        <Text style={styles.requestsLabel}>Friend requests</Text>
        {incoming.length > 0 && <View style={styles.countBadge}><Text style={styles.count}>{incoming.length}</Text></View>}
        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
      </Pressable>
      {friends.length === 0 ? (
        <EmptyState pose="wave" title="No friends yet" message="Add someone you know to start exchanging letters.">
          <Button label="Add a friend" onPress={() => router.push("/friends/add")} style={{ marginTop: spacing.md }} />
        </EmptyState>
      ) : (
        <>
          <Text style={styles.heading} accessibilityRole="header">
            YOUR FRIENDS
          </Text>
          {friends.map((f) => (
            <Pressable
              key={f.id}
              onPress={() => router.push({ pathname: "/friends/[id]", params: { id: f.id } })}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.bgSunken }]}
              accessibilityRole="button"
              accessibilityLabel={`${f.name}, @${f.username}`}
            >
              <Avatar initials={f.initials} source={f.avatar} size={48} />
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{f.name}</Text>
                <Text style={styles.handle}>@{f.username}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>
          ))}
        </>
      )}
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  headerAction: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  requests: {
    flexDirection: "row", alignItems: "center", gap: spacing.sm,
    backgroundColor: colors.bgSurface, borderWidth: 1, borderColor: colors.borderDefault,
    borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.lg,
  },
  requestsLabel: { ...type.button, color: colors.textPrimary, flex: 1 },
  countBadge: { minWidth: 24, height: 24, borderRadius: 12, paddingHorizontal: 6, alignItems: "center", justifyContent: "center", backgroundColor: colors.actionSoft },
  count: { ...type.labelSmall, color: colors.textLink },
  heading: { ...type.overline, color: colors.textAccent, marginBottom: spacing.xs },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
  },
  name: { ...type.h3, fontSize: 16, color: colors.textPrimary },
  handle: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
});
