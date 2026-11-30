// Moderate task: confirmation after sending (Figma "Sealed and sent").
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Animated, BackHandler, Easing, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBar } from "@/components/AppBar";
import { Button } from "@/components/Button";
import { PostalTruck } from "@/components/PostalTruck";
import { getFriend, openWhenSealed } from "@/data/compose";
import { useLetters } from "@/state/LettersContext";
import { colors, spacing, type } from "@/theme/tokens";

export default function SealedAndSent() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getSent, showOnLetters } = useLetters();
  const letter = getSent(id);
  const [driveIn] = useState(() => new Animated.Value(0));

  const viewInSent = () => {
    showOnLetters({ view: "Sent", highlightId: id });
    router.dismissTo("/letters");
  };

  useEffect(() => {
    // The truck pulls in from the left and settles.
    Animated.timing(driveIn, { toValue: 1, duration: 700, easing: Easing.out(Easing.back(1.2)), useNativeDriver: true }).start();
    // Nothing to go back to: the letter is already sent. Android back goes to Sent instead.
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      viewInSent();
      return true;
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const friend = getFriend(letter?.toId);
  // Render nothing (not a Redirect) while the screen animates away.
  if (!letter || !friend) return null;

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <AppBar title="Sent" divider />
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text style={styles.title} accessibilityRole="header">
            Sealed and sent!
          </Text>
          <Text style={styles.to}>To {friend.name}</Text>
        </View>

        <Animated.View
          style={[
            styles.illustration,
            {
              opacity: driveIn,
              transform: [{ translateX: driveIn.interpolate({ inputRange: [0, 1], outputRange: [-80, 0] }) }],
            },
          ]}
        >
          <PostalTruck />
        </Animated.View>

        <View style={styles.unlock}>
          <Ionicons name="lock-closed-outline" size={20} color={colors.textLink} />
          <Text style={styles.unlockText}>{openWhenSealed(friend, letter.openWhen)}</Text>
        </View>
      </View>
      <View style={styles.cta}>
        <Button label="View in Sent" onPress={viewInSent} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgCanvas },
  // Figma: content starts 64pt under the app bar, sections 32pt apart.
  content: { flex: 1, alignItems: "center", paddingTop: 64, paddingHorizontal: spacing.xs, gap: spacing.xl },
  heading: { alignItems: "center", gap: spacing.xs },
  title: { ...type.h1, fontSize: 36, lineHeight: 44, color: colors.textPrimary, textAlign: "center" },
  to: { ...type.h3, color: colors.textPrimary, textAlign: "center" },
  illustration: { height: 300, width: 359, alignItems: "center", justifyContent: "center" },
  unlock: { flexDirection: "row", alignItems: "center", gap: spacing.xs, width: 327 },
  unlockText: { ...type.body, color: colors.textLink, flexShrink: 1 },
  cta: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xs },
});
