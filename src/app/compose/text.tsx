// Moderate task: write a text letter.
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { RecipientHeader } from "@/components/RecipientHeader";
import { getFriend, TEXT_LIMIT } from "@/data/compose";
import { useCompose } from "@/state/ComposeContext";
import { colors, fonts, radius, spacing, type } from "@/theme/tokens";

export default function WriteText() {
  const { draft, update, isEditing } = useCompose();
  const [focused, setFocused] = useState(false);
  const [emptyError, setEmptyError] = useState(false);
  const friend = getFriend(draft.toId);
  const length = draft.text.length;
  const over = length - TEXT_LIMIT;
  const bad = over > 0 || emptyError;

  const review = () => {
    if (!draft.text.trim()) {
      setEmptyError(true);
      return;
    }
    if (over > 0) return;
    // Editing a sent letter or a collection message: go back to Edit message; otherwise on to Review.
    if (isEditing) router.back();
    else router.push("/compose/text-review");
  };

  return (
    <ComposeScaffold title="Text message" footer={<Button label={isEditing ? "Done" : "Review message"} onPress={review} />}>
      <RecipientHeader toId={draft.toId} openWhen={draft.openWhen} />
      <View style={[styles.box, focused && { borderColor: colors.borderAccent }, bad && { borderColor: colors.danger }]}>
        <TextInput
          value={draft.text}
          onChangeText={(text) => {
            setEmptyError(false);
            update({ text });
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          multiline
          autoFocus={!draft.text}
          placeholder={`Write something ${friend?.name ?? "they"} will be glad to open…`}
          placeholderTextColor={colors.textPlaceholder}
          style={styles.input}
          textAlignVertical="top"
          accessibilityLabel="Your message"
        />
        <Text style={[styles.counter, over > 0 && { color: colors.danger, fontFamily: fonts.sansSemiBold }]}>
          {length.toLocaleString()} / {TEXT_LIMIT.toLocaleString()}
        </Text>
      </View>
      {over > 0 && (
        <Text style={styles.error} accessibilityRole="alert">
          You’re {over.toLocaleString()} characters over. Trim it to send.
        </Text>
      )}
      {emptyError && (
        <Text style={styles.error} accessibilityRole="alert">
          Write something before you review it.
        </Text>
      )}
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.lg,
    backgroundColor: colors.bgSurface,
    minHeight: 220,
    paddingBottom: 32,
  },
  input: { ...type.bodyLarge, fontSize: 16, lineHeight: 24, color: colors.textPrimary, padding: spacing.md, minHeight: 188 },
  counter: { ...type.caption, color: colors.textSecondary, position: "absolute", right: spacing.md, bottom: spacing.sm },
  error: { ...type.labelSmall, color: colors.danger, marginTop: spacing.xs },
});
