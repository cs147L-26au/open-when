import { StyleSheet, Text, View } from "react-native";

import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

// Paper card for a text letter: overline with when it opens, then the message.
export function LetterCard({ overline, text }: { overline: string; text: string }) {
  return (
    <View style={[styles.card, shadows.soft]}>
      <Text style={styles.overline}>{overline.toUpperCase()}</Text>
      <Text style={styles.text} selectable>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: spacing.md,
    minHeight: 160,
  },
  overline: { ...type.overline, color: colors.textAccent, marginBottom: spacing.xs },
  text: { ...type.bodyLarge, fontSize: 16, lineHeight: 24, color: colors.textPrimary },
});
