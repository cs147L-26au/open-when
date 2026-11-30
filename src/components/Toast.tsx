import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

// Quiet confirmation after an action (Figma "Toast"): teal pill with a check,
// centered just above the tab bar. Shows whenever `message` is set.
export function Toast({ message, bottom = spacing.md }: { message: string | null; bottom?: number }) {
  const [anim] = useState(() => new Animated.Value(0));
  // Keep the last message on screen while the toast fades out.
  const [shown, setShown] = useState(message);
  if (message && message !== shown) setShown(message);

  useEffect(() => {
    Animated.timing(anim, { toValue: message ? 1 : 0, duration: 220, useNativeDriver: true }).start();
  }, [message, anim]);

  return (
    <View pointerEvents="none" style={[styles.wrap, { bottom }]}>
      <Animated.View
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        style={[
          styles.toast,
          shadows.raised,
          { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] },
        ]}
      >
        <Ionicons name="checkmark" size={22} color={colors.textOnAction} />
        <Text style={styles.text}>{shown}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.bgInverse,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  text: { ...type.labelSmall, color: colors.textOnAction },
});
