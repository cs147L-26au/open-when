import Ionicons from "@expo/vector-icons/Ionicons";
import { ComponentRef, Ref, useState } from "react";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";

import { colors, radius, spacing, type } from "@/theme/tokens";

type Props = TextInputProps & {
  label: string;
  error?: string;
  /** Magnifier for search fields (Add friend). */
  search?: boolean;
  /** Fixed text before the input, e.g. "@" for usernames. */
  prefix?: string;
  /** To focus the field from outside (e.g. "Try another username"). */
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
};

// Labeled text input matching the Figma fields: surface fill, hairline border,
// chestnut border on focus, red border plus message on error.
export function TextField({ label, error, search, prefix, inputRef, style, ...input }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, focused && { borderColor: colors.borderAccent }, !!error && { borderColor: colors.danger }]}>
        {search && <Ionicons name="search" size={20} color={colors.textPrimary} />}
        {prefix && <Text style={styles.prefix}>{prefix}</Text>}
        <TextInput
          ref={inputRef}
          placeholderTextColor={colors.textPlaceholder}
          autoCorrect={false}
          {...input}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          style={[styles.input, style]}
          accessibilityLabel={label}
        />
      </View>
      {!!error && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { ...type.labelSmall, color: colors.textPrimary, marginBottom: 6 },
  box: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.md,
    backgroundColor: colors.bgSurface,
    paddingHorizontal: spacing.md,
  },
  prefix: { ...type.bodyLarge, color: colors.textSecondary, marginRight: -6 },
  input: { flex: 1, ...type.bodyLarge, color: colors.textPrimary, height: "100%" },
  error: { ...type.labelSmall, color: colors.danger, marginTop: spacing.xs },
});
