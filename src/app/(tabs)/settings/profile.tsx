// Profile – your account (how friends see you).
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { Toast } from "@/components/Toast";
import { initialsFor } from "@/data/account";
import { useAccount } from "@/state/AccountContext";
import { useLetters } from "@/state/LettersContext";
import { colors, spacing, type } from "@/theme/tokens";

export default function ProfileScreen() {
  const { account } = useAccount();
  const { notice } = useLetters();
  return (
    <ComposeScaffold
      title="Profile"
      inTabs
      overlay={<Toast message={notice} />}
    >
      <View style={styles.top}>
        <Avatar initials={initialsFor(account.displayName)} source={account.photoUri ? { uri: account.photoUri } : undefined} size={112} />
        <Text style={styles.name} accessibilityRole="header">
          {account.displayName}
        </Text>
        <Text style={styles.handle}>@{account.username}</Text>
      </View>
      <View style={styles.actions}>
        <Button label="Edit profile" onPress={() => router.push("/settings/edit-profile")} />
      </View>
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: "center", gap: spacing.xxs, marginTop: spacing.md },
  name: { ...type.h1, color: colors.textPrimary, marginTop: spacing.sm },
  handle: { ...type.body, color: colors.textSecondary },
  actions: { marginTop: spacing.lg },
});
