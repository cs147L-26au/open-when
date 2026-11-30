import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";

import { colors, radius, type } from "@/theme/tokens";

type Props = {
  label: string;
  onPress?: () => void;
  /** "primary" = filled chestnut pill, "soft" = camel fill for the low-emphasis
   * alternate (e.g. "Edit text"), "text" = quiet teal link-style button. */
  variant?: "primary" | "soft" | "text";
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
};

export function Button({ label, onPress, variant = "primary", disabled, style, accessibilityHint }: Props) {
  const isPrimary = variant === "primary";
  const isSoft = variant === "soft";
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      accessibilityHint={accessibilityHint}
      hitSlop={4}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : isSoft ? styles.soft : styles.text,
        isPrimary && disabled && styles.primaryDisabled,
        pressed && !disabled && (isPrimary || isSoft ? styles.primaryPressed : styles.textPressed),
        style,
      ]}
    >
      <Text
        style={[
          type.button,
          { color: isPrimary ? colors.textOnAction : isSoft ? colors.textPrimary : colors.textLink },
          isPrimary && disabled && { color: colors.textPlaceholder },
        ]}
      >
        {label}
      </Text>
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
  primary: { backgroundColor: colors.actionPrimary },
  primaryPressed: { opacity: 0.85 },
  primaryDisabled: { backgroundColor: colors.actionDisabled },
  soft: { backgroundColor: colors.actionSoft },
  text: { backgroundColor: "transparent" },
  textPressed: { backgroundColor: colors.bgSunken },
});
