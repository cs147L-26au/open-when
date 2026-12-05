// Settings – preferences and account.
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import { ReactNode, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ActionSheet } from "@/components/ActionSheet";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Stampy } from "@/components/Stampy";
import { Toast } from "@/components/Toast";
import { initialsFor } from "@/data/account";
import { useAccount } from "@/state/AccountContext";
import { useAuth } from "@/state/AuthContext";
import { useLetters } from "@/state/LettersContext";
import { useResetDemo } from "@/state/useResetDemo";
import { colors, radius, spacing, type } from "@/theme/tokens";

export default function SettingsScreen() {
  const { account, notifications, ringConnected } = useAccount();
  const { signOut } = useAuth();
  const { notice, showNotice } = useLetters();
  // Reset demo rewrites the test account's data, so only the demo account (@jamie) offers it.
  const isDemoAccount = account.username === "jamie";
  const resetDemo = useResetDemo();
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);

  const alerts =
    notifications.lettersReady && notifications.friendRequests
      ? "Letter and friend alerts"
      : notifications.lettersReady
        ? "Letter alerts only"
        : notifications.friendRequests
          ? "Friend alerts only"
          : "Notifications off";

  return (
    <ComposeScaffold
      title="Settings"
      onBack={null}
      inTabs
      right={
        isDemoAccount && <Pressable
          onPress={() => setOptionsOpen(true)}
          style={({ pressed }) => [styles.more, pressed && { backgroundColor: colors.bgSunken }]}
          accessibilityRole="button"
          accessibilityLabel="More options"
        >
          <Ionicons name="ellipsis-horizontal" size={24} color={colors.iconDefault} accessible={false} />
        </Pressable>
      }
      overlay={<Toast message={notice} />}
      footer={
        <Button label="Sign out" variant="danger" onPress={() => setConfirmSignOut(true)} />
      }
    >
      <View style={styles.profile}>
        <Avatar
          initials={initialsFor(account.displayName)}
          source={account.photoUri ? { uri: account.photoUri } : undefined}
          size={76}
          style={styles.avatar}
          textStyle={styles.avatarText}
        />
        <View style={styles.profileCopy}>
          <Text style={styles.name} accessibilityRole="header">{account.displayName}</Text>
          <Text style={styles.username} numberOfLines={1}>@{account.username}</Text>
          <Pressable
            onPress={() => router.push("/settings/edit-profile")}
            style={({ pressed }) => [styles.editProfile, pressed && { opacity: 0.7 }]}
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
          >
            <Text style={styles.editProfileText}>Edit profile</Text>
            <Ionicons name="arrow-up-outline" size={14} color={colors.textLink} style={{ transform: [{ rotate: "45deg" }] }} accessible={false} />
          </Pressable>
        </View>
      </View>

      <Text style={styles.sectionTitle}>MAKE IT YOURS</Text>
      <View style={styles.group}>
        <SettingsRow onPress={() => router.push("/settings/notifications")} label={`Notifications, ${alerts}`}>
          <View style={styles.iconTile}>
            <Ionicons name="notifications-outline" size={21} color={colors.textAccent} accessible={false} />
          </View>
          <View style={styles.rowCopy}>
            <Text style={styles.rowTitle}>Notifications</Text>
            <Text style={styles.rowSubtitle}>{alerts}</Text>
          </View>
        </SettingsRow>
        <SettingsRow separator onPress={() => router.push("/settings/ring")} label={`Your ring, ${ringConnected ? "connected" : "not connected"}`}>
          <View style={[styles.iconTile, styles.ringIcon]}>
            <MaterialCommunityIcons name="ring" size={21} color={colors.textLink} accessible={false} />
          </View>
          <View style={styles.rowCopy}>
            <Text style={styles.rowTitle}>Your ring</Text>
            <View style={styles.ringStatus}>
              {ringConnected && <Ionicons name="checkmark" size={13} color={colors.textLink} accessible={false} />}
              <Text style={[styles.rowSubtitle, styles.ringStatusText, ringConnected && { color: colors.textLink }]}>
                {ringConnected ? "Connected" : "Not connected"}
              </Text>
            </View>
          </View>
        </SettingsRow>
      </View>

      <View style={styles.note}>
        <Stampy pose="love" size={96} />
        <Text style={styles.noteText}>A little care,{"\n"}just for you.</Text>
      </View>

      <ActionSheet
        visible={optionsOpen}
        caption="Demo options"
        onDismiss={() => setOptionsOpen(false)}
        actions={[
          ...(isDemoAccount
            ? [
                {
                  label: "Reset demo",
                  onPress: async () => {
                    setOptionsOpen(false);
                    const error = await resetDemo();
                    if (error) showNotice("Couldn’t reset the demo. Try again.");
                    else router.replace("/");
                  },
                },
              ]
            : []),
          { label: "Cancel", onPress: () => setOptionsOpen(false) },
        ]}
      />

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
          // The app switches to the sign-in screen as soon as the session ends.
          signOut();
        }}
      />
    </ComposeScaffold>
  );
}

function SettingsRow({ children, onPress, label, separator }: { children: ReactNode; onPress: () => void; label: string; separator?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.row, separator && styles.separator, pressed && { backgroundColor: colors.bgSunken }]}
    >
      {children}
      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} accessible={false} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  more: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: radius.full },
  profile: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingTop: spacing.lg, paddingBottom: 20, marginBottom: spacing.lg },
  avatar: { backgroundColor: colors.actionSoft },
  avatarText: { fontFamily: type.h1.fontFamily, fontSize: 28 },
  profileCopy: { flex: 1, minWidth: 0 },
  name: { ...type.h1, color: colors.textPrimary },
  username: { ...type.labelSmall, fontFamily: type.body.fontFamily, color: colors.textSecondary, marginTop: 3 },
  editProfile: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 6, minHeight: 44 },
  editProfileText: { ...type.labelSmall, color: colors.textLink },
  sectionTitle: { ...type.overline, color: colors.textAccent, marginBottom: 10 },
  group: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 13, minHeight: 80, paddingVertical: 15 },
  separator: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderDefault },
  iconTile: { width: 38, height: 38, borderRadius: 11, backgroundColor: colors.accentChestnutSoft, alignItems: "center", justifyContent: "center" },
  ringIcon: { backgroundColor: colors.accentPistachioSoft },
  rowCopy: { flex: 1, minWidth: 0 },
  rowTitle: { ...type.body, fontFamily: type.labelSmall.fontFamily, color: colors.textPrimary },
  rowSubtitle: { ...type.caption, lineHeight: 18, color: colors.textSecondary, marginTop: 3 },
  ringStatus: { flexDirection: "row", alignItems: "center", gap: spacing.xxs, marginTop: 3 },
  ringStatusText: { marginTop: 0, flexShrink: 1 },
  note: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm, marginTop: spacing.lg, paddingVertical: spacing.xxs },
  noteText: { ...type.hand, color: colors.textAccent, flexShrink: 1 },
});
