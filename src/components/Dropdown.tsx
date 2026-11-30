import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Modal, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

type Props<T extends string> = {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
  /** Shown in placeholder color while value is "". Once a value is picked it shows in primary text. */
  placeholder?: string;
  /** Red border for validation errors (e.g. "Pick who it's for first"). */
  error?: boolean;
  /** Turns an option value into display text, e.g. a friend id into their name. */
  getLabel?: (v: T) => string;
  /** Replaces the default { flex: 1 } (two dropdowns sharing a row). Pass {} inside a column. */
  containerStyle?: StyleProp<ViewStyle>;
  /** Opens the list right under the field (Figma Dropdown menu) instead of in a centered sheet. */
  inline?: boolean;
};

// Labeled select field matching the Figma "Person" / "Sort by" inputs. Opens a small sheet of options.
export function Dropdown<T extends string>({
  label,
  value,
  options,
  onChange,
  placeholder,
  error,
  getLabel = (v) => v,
  containerStyle,
  inline,
}: Props<T>) {
  const [open, setOpen] = useState(false);
  const empty = value === "";
  const shown = empty && placeholder ? placeholder : getLabel(value);
  return (
    <View style={containerStyle ?? { flex: 1 }}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        onPress={() => setOpen((o) => (inline ? !o : true))}
        style={[styles.field, error && { borderColor: colors.danger }, inline && open && { borderColor: colors.borderAccent }]}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${shown}`}
        accessibilityHint="Opens a list of choices"
        accessibilityState={{ expanded: open }}
      >
        <Text style={[styles.value, placeholder !== undefined && !empty && { color: colors.textPrimary }]} numberOfLines={1}>
          {shown}
        </Text>
        <Ionicons name={inline && open ? "chevron-up" : "chevron-down"} size={20} color={colors.textPrimary} />
      </Pressable>

      {inline && open && (
        <View style={[styles.menu, shadows.soft]} accessibilityRole="menu">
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
                accessibilityRole="menuitem"
                accessibilityState={{ selected }}
              >
                <Text style={[type.bodyLarge, { color: colors.textPrimary }]}>{getLabel(opt)}</Text>
                {selected && <Ionicons name="checkmark" size={20} color={colors.textAccent} />}
              </Pressable>
            );
          })}
        </View>
      )}

      <Modal visible={!inline && open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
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
                  <Text style={[type.bodyLarge, { color: colors.textPrimary }]}>{getLabel(opt)}</Text>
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
  menu: {
    marginTop: 6,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.xxs,
  },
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
