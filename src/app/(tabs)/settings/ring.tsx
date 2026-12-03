// Your ring – connection status. Pairing is simulated for this prototype.
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { Toast } from "@/components/Toast";
import { useAccount } from "@/state/AccountContext";
import { useLetters } from "@/state/LettersContext";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

export default function YourRing() {
  const { ringConnected, setRingConnected } = useAccount();
  const { notice, showNotice } = useLetters();

  return (
    <ComposeScaffold
      title="Your ring"
      inTabs
      overlay={<Toast message={notice} />}
      footer={
        <>
          {ringConnected ? (
            <Button
              label="Disconnect ring"
              variant="danger"
              onPress={() => {
                setRingConnected(false);
                showNotice("Ring disconnected");
              }}
            />
          ) : (
            <Button label="Connect ring" onPress={() => router.push("/settings/connect-ring")} />
          )}
          <Button label="Done" variant="text" onPress={() => router.back()} />
        </>
      }
    >
      <View style={[styles.card, shadows.soft]}>
        <View style={styles.titleRow}>
          <MaterialCommunityIcons name="ring" size={22} color={colors.textPrimary} />
          <Text style={styles.title}>{ringConnected ? "Ring connected" : "No ring connected"}</Text>
        </View>
        <Text style={styles.sub}>
          {ringConnected ? "Your ring can help unlock mood letters." : "Connect your ring so mood letters can find their moment."}
        </Text>
      </View>
      <Text style={styles.body}>
        Mood letters arrive when your ring senses the mood your friend chose, and you can open them early anytime. Date letters unlock on their date.
      </Text>
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.bgSurface, borderWidth: 1, borderColor: colors.borderDefault, borderRadius: radius.lg, padding: spacing.md },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  title: { ...type.h3, color: colors.textPrimary },
  sub: { ...type.caption, color: colors.textSecondary, marginTop: 4, marginLeft: 30 },
  body: { ...type.body, color: colors.textSecondary, marginTop: spacing.md },
});
