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
      overlay={<Toast message={notice} bottom={96} />}
      footer={<Button label="Edit profile" onPress={() => router.push("/settings/edit-profile")} />}
    >
      <View style={styles.top}>
        <Avatar initials={initialsFor(account.displayName)} size={64} />
        <Text style={styles.name} accessibilityRole="header">
          {account.displayName}
        </Text>
        <Text style={styles.handle}>@{account.username}</Text>
      </View>
      <Text style={styles.note}>This is how friends see you.</Text>
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: "center", gap: 4, marginTop: spacing.sm },
  name: { ...type.h2, color: colors.textPrimary, marginTop: spacing.xs },
  handle: { ...type.caption, color: colors.textSecondary },
  note: { ...type.body, color: colors.textPrimary, textAlign: "center", marginTop: spacing.xl },
});
