// Settings – preferences and account.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { ReactNode, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { Avatar } from "@/components/Avatar";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { IconBadge } from "@/components/IconBadge";
import { Toast } from "@/components/Toast";
import { initialsFor } from "@/data/account";
import { useAccount } from "@/state/AccountContext";
import { useLetters } from "@/state/LettersContext";
import { useResetDemo } from "@/state/useResetDemo";
import { colors, radius, spacing, type } from "@/theme/tokens";

export default function SettingsScreen() {
  const { account, notifications, ringConnected, setSignedIn } = useAccount();
  const { notice } = useLetters();
  const resetDemo = useResetDemo();
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  const alerts =
    notifications.lettersReady && notifications.friendRequests
      ? "Letter and friend alerts"
      : notifications.lettersReady
        ? "Letter alerts only"
        : notifications.friendRequests
          ? "Friend alerts only"
          : "Off";

  return (
    <ComposeScaffold
      title="Settings"
      onBack={null}
      inTabs
      overlay={<Toast message={notice} bottom={120} />}
      footer={
        <>
          <Button label="Sign out" variant="danger" onPress={() => setConfirmSignOut(true)} />
          {/* For the team running usability tests: back to the start of every task. */}
          <Pressable
            onPress={() => {
              resetDemo();
              router.replace("/");
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Reset demo, for testers"
          >
            <Text style={styles.reset}>For testers · Reset demo</Text>
          </Pressable>
        </>
      }
    >
      <SettingsCard onPress={() => router.push("/settings/profile")} label={`Profile, @${account.username}`}>
        <View style={styles.wideRow}>
          <Avatar initials={initialsFor(account.displayName)} source={account.photoUri ? { uri: account.photoUri } : undefined} />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Profile</Text>
            <Text style={styles.cardSub}>@{account.username}</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={colors.textPrimary} />
        </View>
      </SettingsCard>

      <View style={styles.pair}>
        <SettingsCard half onPress={() => router.push("/settings/notifications")} label={`Notifications, ${alerts}`}>
          <View style={styles.tileTop}>
            <IconBadge icon="mail-outline" />
            <Ionicons name="chevron-forward" size={22} color={colors.textPrimary} />
          </View>
          <Text style={styles.cardTitle}>Notifications</Text>
          <Text style={styles.cardSub}>{alerts}</Text>
        </SettingsCard>
        <SettingsCard half onPress={() => router.push("/settings/ring")} label={`Your ring, ${ringConnected ? "connected" : "not connected"}`}>
          <View style={styles.tileTop}>
            <IconBadge icon="ring" />
            <Ionicons name="chevron-forward" size={22} color={colors.textPrimary} />
          </View>
          <Text style={styles.cardTitle}>Your ring</Text>
          <Text style={styles.cardSub}>{ringConnected ? "Connected" : "Not connected"}</Text>
        </SettingsCard>
      </View>

      <ConfirmDialog
        visible={confirmSignOut}
        overline="ACCOUNT"
        title="Sign out?"
        message="Your letters will be here when you sign back in."
        cancelLabel="Stay signed in"
        confirmLabel="Sign out"
        destructive
        onCancel={() => setConfirmSignOut(false)}
        onConfirm={() => {
          setConfirmSignOut(false);
          setSignedIn(false);
          router.replace("/signed-out");
        }}
      />
    </ComposeScaffold>
  );
}

function SettingsCard({ children, onPress, label, half }: { children: ReactNode; onPress: () => void; label: string; half?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.card, half && { flex: 1, minHeight: 170 }, pressed && { backgroundColor: colors.bgSunken }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  wideRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, minHeight: 72 },
  pair: { flexDirection: "row", gap: spacing.sm },
  tileTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.md },
  cardTitle: { ...type.h3, color: colors.textPrimary },
  cardSub: { ...type.caption, color: colors.textSecondary, marginTop: 4 },
  reset: { ...type.caption, color: colors.textPlaceholder, textAlign: "center", paddingVertical: spacing.xs },
});
