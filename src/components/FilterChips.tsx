import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { colors, radius, spacing, type } from "@/theme/tokens";

// A row of pill filters (All · Ready to open · Locked · Opened). Selected = filled teal.
export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      accessibilityRole="tablist"
      accessibilityLabel={label}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={o.count !== undefined ? `${o.label}, ${o.count}` : o.label}
            style={({ pressed }) => [styles.chip, on && styles.on, pressed && !on && { backgroundColor: colors.bgSunken }]}
          >
            <Text style={[styles.text, { color: on ? colors.textOnAction : colors.textLink }]}>
              {o.label}
              {o.count !== undefined ? ` · ${o.count}` : ""}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.xs, paddingVertical: 2 },
  chip: {
    height: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    justifyContent: "center",
  },
  on: { backgroundColor: colors.bgInverse, borderColor: colors.bgInverse },
  text: { ...type.labelSmall },
});
