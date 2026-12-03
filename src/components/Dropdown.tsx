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
  /** Red border for validation errors (e.g. "Pick who it’s for first"). */
  error?: boolean;
  /** Turns an option value into display text, e.g. a friend id into their name. */
  getLabel?: (v: T) => string;
  /** Replaces the default { flex: 1 } (two dropdowns sharing a row). Pass {} inside a column. */
  containerStyle?: StyleProp<ViewStyle>;
  /** Opens the list right under the field (Figma Dropdown menu) instead of in a centered sheet. */
  inline?: boolean;
  /** Compact filter control: the label stays available to assistive technology. */
  compact?: boolean;
  /** Compact filters only: highlights the pill when it’s narrowing the list (not on its default). */
  active?: boolean;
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
  compact = false,
  active = false,
}: Props<T>) {
  const [open, setOpen] = useState(false);
  const empty = value === "";
  const shown = empty && placeholder ? placeholder : getLabel(value);
  return (
    <View style={containerStyle ?? (compact ? styles.compactContainer : { flex: 1 })}>
      {!compact && <Text style={styles.label}>{label}</Text>}
      <Pressable
        onPress={() => setOpen((o) => (inline ? !o : true))}
        style={[
          styles.field,
          compact && styles.compactField,
          compact && active && styles.compactActive,
          error && { borderColor: colors.danger },
          inline && open && { borderColor: colors.borderAccent },
        ]}
        hitSlop={compact ? 4 : undefined}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${shown}`}
        accessibilityHint="Opens a list of choices"
        accessibilityState={{ expanded: open }}
      >
        <Text
          style={[
            styles.value,
            compact && styles.compactValue,
            compact && active && { color: colors.textOnAction },
            placeholder !== undefined && !empty && { color: colors.textPrimary },
          ]}
          numberOfLines={1}
        >
          {shown}
        </Text>
        <Ionicons
          name={inline && open ? "chevron-up" : "chevron-down"}
          size={compact ? 14 : 20}
          color={compact && active ? colors.textOnAction : colors.textPrimary}
        />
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
  value: { ...type.bodyLarge, color: colors.textPlaceholder, flex: 1 },
  // Filter pills grow from their own width to fill the row, and never cut their label off
  // (the row wraps instead, on very narrow phones).
  compactContainer: { flexGrow: 1, flexShrink: 0 },
  compactField: { height: 36, borderRadius: radius.full, paddingHorizontal: 10, gap: 2 },
  compactActive: { backgroundColor: colors.bgInverse, borderColor: colors.bgInverse },
  compactValue: { ...type.labelSmall, fontSize: 14, lineHeight: 20, color: colors.textPrimary, flexGrow: 1, flexShrink: 0, flexBasis: "auto" },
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
