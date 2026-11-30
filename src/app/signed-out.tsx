// Signed out – return to Open When. Sign-in is simulated for this prototype.
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBar } from "@/components/AppBar";
import { Button } from "@/components/Button";
import { IconBadge } from "@/components/IconBadge";
import { useAccount } from "@/state/AccountContext";
import { colors, spacing, type } from "@/theme/tokens";

export default function SignedOut() {
  const { setSignedIn } = useAccount();
  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <AppBar title="Open When" divider />
      <View style={styles.content}>
        <IconBadge icon="heart-outline" size={48} round />
        <Text style={styles.title} accessibilityRole="header">
          You’re signed out
        </Text>
        <Text style={styles.body}>Sign in to see your letters and friends.</Text>
      </View>
      <View style={styles.cta}>
        <Button
          label="Sign in"
          onPress={() => {
            setSignedIn(true);
            router.replace("/letters");
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgCanvas },
  content: { flex: 1, alignItems: "center", paddingTop: spacing.xl, paddingHorizontal: spacing.lg, gap: spacing.xs },
  title: { ...type.h2, color: colors.textPrimary, marginTop: spacing.sm },
  body: { ...type.body, color: colors.textSecondary, textAlign: "center" },
  cta: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xs },
});
