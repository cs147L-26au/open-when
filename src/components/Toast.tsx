import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

// Quiet confirmation after an action (Figma "Toast"): teal pill with a check,
// Position within the content area, above any footer actions or bottom navigation.
export function Toast({ message }: { message: string | null }) {
  const [anim] = useState(() => new Animated.Value(0));
  // Keep the last message on screen while the toast fades out.
  const [shown, setShown] = useState(message);
  if (message && message !== shown) setShown(message);

  useEffect(() => {
    Animated.timing(anim, { toValue: message ? 1 : 0, duration: 220, useNativeDriver: true }).start();
  }, [message, anim]);

  return (
    <View pointerEvents="none" style={styles.wrap}>
      <Animated.View
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        style={[
          styles.toast,
          shadows.raised,
          { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [spacing.xs, 0] }) }] },
        ]}
      >
        <Ionicons name="checkmark" size={22} color={colors.textOnAction} />
        <Text style={styles.text}>{shown}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, bottom: spacing.lg, paddingHorizontal: spacing.lg, alignItems: "center" },
  toast: {
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.bgInverse,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  text: { ...type.labelSmall, color: colors.textOnAction, flexShrink: 1 },
});
