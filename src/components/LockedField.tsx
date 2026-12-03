import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, type } from "@/theme/tokens";

// Read-only stand-in for a Dropdown, e.g. the To field once a collection decides who a letter is for.
export function LockedField({ label, value, accessibilityLabel }: { label: string; value: string; accessibilityLabel?: string }) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.field} accessible accessibilityLabel={accessibilityLabel ?? `${label}: ${value}, can’t be changed`}>
        <Text style={styles.value} numberOfLines={1}>
          {value}
        </Text>
        <Ionicons name="lock-closed-outline" size={16} color={colors.textSecondary} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { ...type.labelSmall, color: colors.textPrimary, marginBottom: 6 },
  field: {
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSunken,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  value: { ...type.bodyLarge, color: colors.textPrimary, flex: 1 },
});
