// Connect your ring – device found. Pairing is simulated: a short search, then connect.
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { useAccount } from "@/state/AccountContext";
import { useLetters } from "@/state/LettersContext";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

export default function ConnectRing() {
  const { setRingConnected } = useAccount();
  const { showNotice } = useLetters();
  const [found, setFound] = useState(false);
  const [connecting, setConnecting] = useState(false);
  // Cleared on leave, so Cancel (or back) mid-connect doesn’t connect the ring and pop a second screen.
  const pairing = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (pairing.current) clearTimeout(pairing.current);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setFound(true), 1200);
    return () => clearTimeout(t);
  }, []);

  const connect = () => {
    setConnecting(true);
    pairing.current = setTimeout(() => {
      setRingConnected(true);
      showNotice("Ring connected");
      router.back();
    }, 1200);
  };

  return (
    <ComposeScaffold
      title="Connect your ring"
      inTabs
      footer={
        <>
          <Button label={connecting ? "Connecting…" : "Connect ring"} onPress={connect} disabled={!found || connecting} />
          <Button label="Cancel" variant="text" onPress={() => router.back()} disabled={connecting} />
        </>
      }
    >
      <Text style={styles.intro}>Keep your ring nearby while you connect.</Text>
      <View style={[styles.card, shadows.soft]} accessibilityLiveRegion="polite">
        <View style={styles.titleRow}>
          <MaterialCommunityIcons name="ring" size={22} color={colors.textPrimary} />
          <Text style={styles.title}>Your ring</Text>
          {(!found || connecting) && <ActivityIndicator size="small" color={colors.textSecondary} style={{ marginLeft: "auto" }} />}
        </View>
        <Text style={styles.sub}>{connecting ? "Connecting…" : found ? "Found nearby · Ready to connect" : "Looking for your ring…"}</Text>
      </View>
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  intro: { ...type.body, color: colors.textSecondary, marginBottom: spacing.md },
  card: { backgroundColor: colors.bgSurface, borderWidth: 1, borderColor: colors.borderDefault, borderRadius: radius.lg, padding: spacing.md },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  title: { ...type.h3, color: colors.textPrimary },
  sub: { ...type.caption, color: colors.textSecondary, marginTop: 4, marginLeft: 30 },
});
