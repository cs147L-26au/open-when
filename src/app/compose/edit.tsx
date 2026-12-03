// Moderate task: Edit letter (Figma "Edit letter", "Edit letter (voice)", "Edit letter (photo)").
// Opened from a locked letter in Sent, or from a message in a collection (complex task).
// Change who it’s to (not in a collection: that follows the collection), when it opens, or the message itself.
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { BackHandler, Pressable, StyleSheet, Text, View } from "react-native";

import { ActionDialog } from "@/components/ActionDialog";
import { Button } from "@/components/Button";
import { ChoiceChip } from "@/components/ChoiceChip";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { Dropdown } from "@/components/Dropdown";
import { EditRecordingSheet } from "@/components/EditRecordingSheet";
import { LetterPhoto } from "@/components/LetterPhoto";
import { VoicePlayer } from "@/components/VoicePlayer";
import { getFriend, openWhenSummary } from "@/data/compose";
import { useCompose } from "@/state/ComposeContext";
import { useFriends } from "@/state/FriendsContext";
import { useSendLetter } from "@/state/useSendLetter";
import { colors, radius, spacing, type } from "@/theme/tokens";

export default function EditMessage() {
  const { draft, update, isDirty, target } = useCompose();
  const { onSend } = useSendLetter();
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [recordingSheet, setRecordingSheet] = useState(false);
  const friend = getFriend(draft.toId);
  const { friends } = useFriends();
  const toOptions = [...friends.map((f) => f.id), ...(draft.toId && !friends.some((f) => f.id === draft.toId) ? [draft.toId] : [])];

  const leave = () => (isDirty ? setConfirmLeave(true) : router.back());

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      leave();
      return true;
    });
    return () => sub.remove();
  });

  const editContent = () => {
    if (draft.kind === "text") router.push("/compose/text");
    else if (draft.kind === "voice") setRecordingSheet(true);
    else router.push({ pathname: "/compose/photo", params: { from: "edit" } });
  };

  const editLabel = draft.kind === "text" ? "Edit text" : draft.kind === "voice" ? "Edit recording" : "Change photo";

  return (
    <ComposeScaffold title="Edit letter" onBack={leave} footer={<Button label="Save changes" onPress={onSend} disabled={!isDirty} />}>
      <View style={{ gap: spacing.md }}>
        {!target && (
          <Dropdown
            label="To"
            value={draft.toId ?? ""}
            options={toOptions}
            getLabel={(id) => getFriend(id)?.name ?? id}
            placeholder="Choose a friend"
            containerStyle={{}}
            inline
            onChange={(id) => update({ toId: id })}
          />
        )}

        <View>
          <Text style={styles.label}>Open when…</Text>
          <View style={styles.row}>
            <ChoiceChip label="On a date" selected={draft.openWhen?.type === "date"} onPress={() => router.push("/compose/date")} />
            <ChoiceChip label="In a mood" selected={draft.openWhen?.type === "mood"} onPress={() => router.push("/compose/mood")} />
          </View>
          {friend && draft.openWhen && <Text style={styles.summary}>{openWhenSummary(friend, draft.openWhen)}</Text>}
        </View>

        <View>
          <Text style={styles.label}>Letter</Text>
          {/* Voice gets a real player (not a tap-to-edit preview) so you can hear a redo or add right away. */}
          {draft.kind === "voice" && draft.voice && <VoicePlayer voice={draft.voice} compact />}
          <Pressable onPress={editContent} accessibilityRole="button" accessibilityLabel={editLabel}>
            {draft.kind === "text" && (
              <View style={styles.preview}>
                <Text style={styles.previewText} numberOfLines={3}>
                  {draft.text}
                </Text>
              </View>
            )}
            {draft.kind === "photo" && draft.photo && (
              <LetterPhoto photo={draft.photo} style={styles.photo} />
            )}
          </Pressable>
          <Button label={editLabel} variant="soft" onPress={editContent} style={{ marginTop: spacing.xs }} />
        </View>
      </View>

      {draft.voice && (
        <EditRecordingSheet visible={recordingSheet} seconds={draft.voice.seconds} onClose={() => setRecordingSheet(false)} />
      )}

      <ActionDialog
        visible={confirmLeave}
        overline="NOT SAVED YET"
        title="Discard your changes?"
        message={
          target
            ? "Your letter stays the way it was before you started editing."
            : `${friend?.name ?? "Your friend"} will still get the letter as you first sent it.`
        }
        onDismiss={() => setConfirmLeave(false)}
        actions={[
          {
            label: "Save changes",
            tone: "primary",
            onPress: () => {
              setConfirmLeave(false);
              onSend();
            },
          },
          {
            label: "Discard changes",
            tone: "danger",
            onPress: () => {
              setConfirmLeave(false);
              router.back();
            },
          },
          { label: "Keep editing", onPress: () => setConfirmLeave(false) },
        ]}
      />
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  label: { ...type.labelSmall, color: colors.textPrimary, marginBottom: 6 },
  row: { flexDirection: "row", gap: spacing.sm },
  summary: { ...type.labelSmall, color: colors.textAccent, marginTop: spacing.xs },
  preview: { backgroundColor: colors.bgSunken, borderRadius: radius.lg, padding: spacing.md },
  previewText: { ...type.bodyLarge, color: colors.textPrimary },
  photo: { height: 140 },
});
