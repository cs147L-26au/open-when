// Moderate task: write a text letter.
import { router, useNavigation } from "expo-router";
import { ComponentRef, useEffect, useRef, useState } from "react";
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
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const navigation = useNavigation();

  // Open the keyboard once the screen has finished sliding in. Focusing during the push
  // (autoFocus) raised the keyboard mid-animation and made the layout jump.
  useEffect(() => {
    if (draft.text) return;
    let done = false;
    const focus = () => {
      if (done) return;
      done = true;
      input.current?.focus();
    };
    const sub = navigation.addListener("transitionEnd" as never, focus);
    const fallback = setTimeout(focus, 500);
    return () => {
      sub();
      clearTimeout(fallback);
    };
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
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
    // Editing a sent letter or a collection message: go back to Edit letter; otherwise on to Review.
    if (isEditing) router.back();
    else router.push("/compose/text-review");
  };

  return (
    <ComposeScaffold title="Text letter" footer={<Button label={isEditing ? "Done" : "Review letter"} onPress={review} />}>
      <RecipientHeader toId={draft.toId} openWhen={draft.openWhen} />
      <View style={[styles.box, focused && { borderColor: colors.borderAccent }, bad && { borderColor: colors.danger }]}>
        <TextInput
          ref={input}
          value={draft.text}
          onChangeText={(text) => {
            setEmptyError(false);
            update({ text });
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          multiline
          placeholder={`Write something ${friend?.name ?? "they"} will be glad to open…`}
          placeholderTextColor={colors.textPlaceholder}
          style={styles.input}
          textAlignVertical="top"
          accessibilityLabel="Your letter"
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
  input: { ...type.bodyLarge, color: colors.textPrimary, padding: spacing.md, minHeight: 188 },
  counter: { ...type.caption, color: colors.textSecondary, position: "absolute", right: spacing.md, bottom: spacing.sm },
  error: { ...type.labelSmall, color: colors.danger, marginTop: spacing.xs },
});
