import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text } from "react-native";

import { colors, radius, type } from "@/theme/tokens";

// Toggle tile from the Figma "Open when" and "Message format" rows.
// Unselected = outlined surface tile; selected = filled teal with a check.
export function ChoiceChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.chip, selected && styles.on, pressed && { opacity: 0.85 }]}
    >
      {selected && <Ionicons name="checkmark" size={20} color={colors.textOnAction} />}
      <Text style={[type.button, { color: selected ? colors.textOnAction : colors.textLink }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flex: 1,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  on: { backgroundColor: colors.bgInverse, borderColor: colors.bgInverse, borderRadius: radius.lg },
});
