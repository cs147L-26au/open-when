import { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Stampy, StampyPose } from "@/components/Stampy";
import { colors, spacing, type } from "@/theme/tokens";

// The one "nothing here yet" layout: Stampy, a title, a short line, and an optional action.
export function EmptyState({
  pose = "sleeping",
  title,
  message,
  children,
}: {
  pose?: StampyPose;
  title: string;
  message: string;
  children?: ReactNode;
}) {
  return (
    <View style={styles.wrap}>
      <Stampy pose={pose} size={120} />
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.message}>{message}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", paddingHorizontal: spacing.lg, paddingTop: spacing.xl, gap: spacing.xs },
  title: { ...type.h2, color: colors.textPrimary, textAlign: "center", marginTop: spacing.sm },
  message: { ...type.body, color: colors.textSecondary, textAlign: "center", maxWidth: 280 },
});
