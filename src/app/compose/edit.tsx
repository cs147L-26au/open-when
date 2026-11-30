// Moderate task: Edit message (Figma "Edit message", "Edit message (voice)", "Edit message (photo)").
// Opened from a locked letter in Sent. Change who it's to, when it opens, or the message itself.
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
import { formatTime } from "@/components/Waveform";
import { getFriend, openWhenShort } from "@/data/compose";
import { useCompose } from "@/state/ComposeContext";
import { useFriends } from "@/state/FriendsContext";
import { useSendLetter } from "@/state/useSendLetter";
import { colors, radius, spacing, type } from "@/theme/tokens";

// Static bars for the small voice preview (same shape as the big waveform).
const MINI_BARS = [0.3, 0.5, 0.7, 0.45, 0.85, 0.6, 1, 0.75, 0.5, 0.9, 0.65, 0.8, 0.5, 0.95, 0.6, 0.4, 0.75, 0.55, 0.85, 0.45, 0.65, 0.35, 0.5, 0.3];

export default function EditMessage() {
  const { draft, update, isDirty } = useCompose();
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
    <ComposeScaffold title="Edit message" onBack={leave} footer={<Button label="Save changes" onPress={onSend} />}>
      <View style={{ gap: spacing.md }}>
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

        <View>
          <Text style={styles.label}>Open when…</Text>
          <View style={styles.row}>
            <ChoiceChip label="On a date" selected={false} onPress={() => router.push("/compose/date")} />
            <ChoiceChip label="In a mood" selected={false} onPress={() => router.push("/compose/mood")} />
          </View>
          {friend && draft.openWhen && <Text style={styles.summary}>{openWhenShort(friend, draft.openWhen)}</Text>}
        </View>

        <View>
          <Text style={styles.label}>Message</Text>
          <Pressable onPress={editContent} accessibilityRole="button" accessibilityLabel={editLabel}>
            {draft.kind === "text" && (
              <View style={styles.preview}>
                <Text style={styles.previewText} numberOfLines={3}>
                  {draft.text}
                </Text>
              </View>
            )}
            {draft.kind === "voice" && draft.voice && (
              <View style={[styles.preview, styles.voiceRow]}>
                <View style={styles.miniBars}>
                  {MINI_BARS.map((h, i) => (
                    <View key={i} style={[styles.miniBar, { height: 48 * h }]} />
                  ))}
                </View>
                <Text style={styles.duration}>{formatTime(draft.voice.seconds)}</Text>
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
        overline="NOT SAVED"
        title="Discard your changes?"
        message={`${friend?.name ?? "Your friend"} will still get the letter as you first sent it.`}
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
  previewText: { ...type.bodyLarge, fontSize: 16, lineHeight: 24, color: colors.textPrimary },
  voiceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", height: 88 },
  miniBars: { flexDirection: "row", alignItems: "center", gap: 4, height: 48 },
  miniBar: { width: 4, borderRadius: 2, backgroundColor: colors.actionPrimary },
  duration: { ...type.h3, fontFamily: type.body.fontFamily, color: colors.textPrimary },
  photo: { height: 140 },
});
