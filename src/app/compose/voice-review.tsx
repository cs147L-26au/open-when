// Moderate task: listen back, check the transcript, then send.
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { EditRecordingSheet } from "@/components/EditRecordingSheet";
import { RecipientHeader } from "@/components/RecipientHeader";
import { VoicePlayer } from "@/components/VoicePlayer";
import { useCompose } from "@/state/ComposeContext";
import { useSendLetter } from "@/state/useSendLetter";
import { colors, spacing, type } from "@/theme/tokens";

export default function ReviewVoice() {
  const { draft } = useCompose();
  const { label, onSend } = useSendLetter();
  const [editing, setEditing] = useState(false);
  if (!draft.voice) return null;

  return (
    <ComposeScaffold
      title="Review message"
      footer={
        <>
          <Button label="Edit recording" variant="soft" onPress={() => setEditing(true)} />
          <Button label={label} onPress={onSend} />
        </>
      }
    >
      <RecipientHeader toId={draft.toId} openWhen={draft.openWhen} />
      {/* key remounts the player when a new recording replaces the old one. */}
      <VoicePlayer key={`${draft.voice.segments.length}-${draft.voice.seconds}`} voice={draft.voice} />

      <View style={styles.txHeader}>
        <Text style={styles.overline}>TRANSCRIPT</Text>
        <Pressable onPress={() => router.push("/compose/transcript")} hitSlop={10} accessibilityRole="button" accessibilityLabel="Edit transcript">
          <Text style={styles.edit}>Edit</Text>
        </Pressable>
      </View>
      {draft.voice.transcript ? (
        <Text style={styles.transcript}>{draft.voice.transcript}</Text>
      ) : (
        <Text style={styles.empty}>
          {draft.voice.transcribed
            ? "Nothing was picked up. Tap Edit to type what you said."
            : "Tap Edit to type what you said, so they can read along. (Live transcripts work in the development build.)"}
        </Text>
      )}

      <EditRecordingSheet visible={editing} seconds={draft.voice.seconds} onClose={() => setEditing(false)} />
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  txHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: spacing.lg, marginBottom: spacing.xs },
  overline: { ...type.overline, color: colors.textAccent },
  edit: { ...type.labelSmall, color: colors.textLink },
  transcript: { ...type.bodyLarge, color: colors.textPrimary },
  empty: { ...type.body, color: colors.textSecondary },
});
