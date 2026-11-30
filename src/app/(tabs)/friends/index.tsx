// Friends – your people (and "Friends – first visit" when the list is empty).
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { IconBadge } from "@/components/IconBadge";
import { Toast } from "@/components/Toast";
import { useFriends } from "@/state/FriendsContext";
import { useLetters } from "@/state/LettersContext";
import { colors, spacing, type } from "@/theme/tokens";

export default function FriendsScreen() {
  const { friends, incoming } = useFriends();
  const { notice } = useLetters();

  const requestLine =
    incoming.length === 1
      ? `${incoming[0].name} sent you a friend request.`
      : incoming.length > 1
        ? `${incoming.length} people sent you friend requests.`
        : null;

  return (
    <ComposeScaffold
      title="Friends"
      onBack={null}
      inTabs
      overlay={<Toast message={notice} bottom={140} />}
      footer={
        <>
          <Button label={friends.length ? "Add friend" : "Add a friend"} icon={friends.length ? "add" : undefined} onPress={() => router.push("/friends/add")} />
          <Button label="Friend requests" variant="secondary" onPress={() => router.push("/friends/requests")} />
        </>
      }
    >
      {requestLine && (
        <Pressable onPress={() => router.push("/friends/requests")} accessibilityRole="link" hitSlop={8}>
          <Text style={styles.request}>{requestLine}</Text>
        </Pressable>
      )}

      {friends.length === 0 ? (
        <View style={styles.empty}>
          <IconBadge icon="heart-outline" size={48} round />
          <Text style={styles.emptyTitle}>No friends yet</Text>
          <Text style={styles.emptyMsg}>Add someone you know to start exchanging letters.</Text>
        </View>
      ) : (
        <>
          <Text style={styles.heading} accessibilityRole="header">
            Your friends
          </Text>
          {friends.map((f) => (
            <Pressable
              key={f.id}
              onPress={() => router.push({ pathname: "/friends/[id]", params: { id: f.id } })}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.bgSunken }]}
              accessibilityRole="button"
              accessibilityLabel={`${f.name}, @${f.username}`}
            >
              <Avatar initials={f.initials} />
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
  request: { ...type.labelSmall, fontFamily: type.caption.fontFamily, color: colors.textLink, marginBottom: spacing.md },
  heading: { ...type.h3, color: colors.textPrimary, marginBottom: spacing.xs },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderDefault,
  },
  name: { ...type.h3, fontSize: 16, color: colors.textPrimary },
  handle: { ...type.body, color: colors.textSecondary },
  empty: { alignItems: "center", paddingTop: spacing.xl, gap: spacing.xs },
  emptyTitle: { ...type.h2, color: colors.textPrimary, marginTop: spacing.xs },
  emptyMsg: { ...type.body, color: colors.textSecondary, textAlign: "center", maxWidth: 260 },
});
