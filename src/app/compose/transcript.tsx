// Moderate task: fix what the transcript got wrong.
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { getFriend } from "@/data/compose";
import { useCompose } from "@/state/ComposeContext";
import { colors, radius, spacing, type } from "@/theme/tokens";

export default function EditTranscript() {
  const { draft, update } = useCompose();
  const [text, setText] = useState(draft.voice?.transcript ?? "");
  const friend = getFriend(draft.toId);

  const save = () => {
    if (draft.voice && text.trim()) update({ voice: { ...draft.voice, transcript: text.trim() } });
    router.back();
  };

  return (
    <ComposeScaffold title="Edit transcript" footer={<Button label="Save transcript" onPress={save} disabled={!text.trim()} />}>
      <Text style={styles.body}>
        {draft.voice?.transcript
          ? `Fix anything the transcript got wrong. ${friend?.name ?? "Your friend"} sees it under your recording.`
          : `Type what you said. ${friend?.name ?? "Your friend"} sees it under your recording.`}
      </Text>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        autoFocus
        placeholder="What you said…"
        placeholderTextColor={colors.textPlaceholder}
        textAlignVertical="top"
        style={styles.input}
        accessibilityLabel="Transcript"
      />
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  body: { ...type.body, color: colors.textSecondary, marginBottom: spacing.md },
  input: {
    ...type.bodyLarge,
    color: colors.textPrimary,
    minHeight: 200,
    borderWidth: 1,
    borderColor: colors.borderAccent,
    borderRadius: radius.lg,
    backgroundColor: colors.bgSurface,
    padding: spacing.md,
  },
});
