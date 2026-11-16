import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

type Props<T extends string> = {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
};

// Labeled select field matching the Figma "Person" / "Sort by" inputs. Opens a small sheet of options.
export function Dropdown<T extends string>({ label, value, options, onChange }: Props<T>) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        onPress={() => setOpen(true)}
        style={styles.field}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        accessibilityHint="Opens a list of choices"
      >
        <Text style={styles.value} numberOfLines={1}>
          {value}
        </Text>
        <Ionicons name="chevron-down" size={20} color={colors.textPrimary} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.scrim} onPress={() => setOpen(false)}>
          <View style={[styles.sheet, shadows.raised]}>
            <Text style={styles.sheetTitle}>{label}</Text>
            {options.map((opt) => {
              const selected = opt === value;
              return (
                <Pressable
                  key={opt}
                  onPress={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  style={({ pressed }) => [styles.option, (pressed || selected) && { backgroundColor: colors.bgSunken }]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <Text style={[type.bodyLarge, { color: colors.textPrimary }]}>{opt}</Text>
                  {selected && <Ionicons name="checkmark" size={20} color={colors.textAccent} />}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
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
    backgroundColor: colors.bgSurface,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  value: { ...type.body, fontSize: 16, color: colors.textPlaceholder, flex: 1 },
  scrim: { flex: 1, backgroundColor: colors.overlayScrim, justifyContent: "center", padding: spacing.lg },
  sheet: { backgroundColor: colors.bgSurface, borderRadius: radius.lg, padding: spacing.xs },
  sheetTitle: { ...type.overline, color: colors.textAccent, padding: spacing.sm },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.sm,
    borderRadius: radius.md,
  },
});
