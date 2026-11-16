import Ionicons from "@expo/vector-icons/Ionicons";
import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, spacing, type } from "@/theme/tokens";

type Props = {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
  /** Bottom hairline, used on the listen screen. */
  divider?: boolean;
};

export function AppBar({ title, onBack, right, divider }: Props) {
  return (
    <View style={[styles.bar, divider && styles.divider]}>
      <View style={styles.side}>
        {onBack && (
          <Pressable onPress={onBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
            <Ionicons name="chevron-back" size={24} color={colors.textAccent} />
          </Pressable>
        )}
      </View>
      <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
        {title}
      </Text>
      <View style={[styles.side, { alignItems: "flex-end" }]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
  },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderDefault },
  side: { width: 40 },
  title: { ...type.h3, flex: 1, textAlign: "center", color: colors.textPrimary },
});
