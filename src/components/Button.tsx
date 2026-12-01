import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";

import { colors, radius, type } from "@/theme/tokens";

type Variant = "primary" | "secondary" | "soft" | "outline" | "text" | "danger";

type Props = {
  label: string;
  onPress?: () => void;
  /** "primary" = filled chestnut, "secondary" = filled teal (e.g. "Friend requests"),
   * "soft" = camel fill for the low-emphasis alternate (e.g. "Edit text"),
   * "outline" = surface fill with a hairline border and teal label (e.g. "Add message"),
   * "text" = quiet teal link-style button, "danger" = red text (e.g. "Remove friend"). */
  variant?: Variant;
  /** Optional Ionicons glyph before the label (e.g. "add" for "Add friend"). */
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
};

const FILL: Record<Variant, string> = {
  primary: colors.actionPrimary,
  secondary: colors.bgInverse,
  soft: colors.actionSoft,
  outline: colors.bgSurface,
  text: "transparent",
  danger: "transparent",
};
const INK: Record<Variant, string> = {
  primary: colors.textOnAction,
  secondary: colors.textOnAction,
  soft: colors.textPrimary,
  outline: colors.textLink,
  text: colors.textLink,
  danger: colors.danger,
};

export function Button({ label, onPress, variant = "primary", icon, disabled, style, accessibilityHint }: Props) {
  const filled = variant === "primary" || variant === "secondary" || variant === "soft";
  const ink = disabled && filled ? colors.textPlaceholder : INK[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      accessibilityHint={accessibilityHint}
      hitSlop={4}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: FILL[variant] },
        variant === "outline" && styles.outline,
        filled && disabled && styles.disabled,
        pressed && !disabled && (filled ? styles.filledPressed : styles.textPressed),
        style,
      ]}
    >
      <View style={styles.row}>
        {icon && <Ionicons name={icon} size={20} color={ink} />}
        <Text style={[type.button, { color: ink }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
  },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  outline: { borderWidth: 1, borderColor: colors.borderDefault },
  disabled: { backgroundColor: colors.actionDisabled },
  filledPressed: { opacity: 0.85 },
  textPressed: { backgroundColor: colors.bgSunken },
});
