// Moderate task: view a letter you sent. Locked letters can still be edited or deleted.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { LetterCard } from "@/components/LetterCard";
import { RecipientHeader } from "@/components/RecipientHeader";
import { LetterPhoto } from "@/components/LetterPhoto";
import { StampyLine } from "@/components/StampyLine";
import { VoicePlayer } from "@/components/VoicePlayer";
import { getFriend, longDate, openWhenShort } from "@/data/compose";
import { useCompose } from "@/state/ComposeContext";
import { useLetters } from "@/state/LettersContext";
import { colors, spacing, type } from "@/theme/tokens";

export default function ViewSent() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getSent, deleteSent, showOnLetters } = useLetters();
  const { startEdit } = useCompose();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const letter = getSent(id);
  const friend = getFriend(letter?.toId);
  // Render nothing (not a Redirect) while the screen animates away after a delete.
  if (!letter || !friend) return null;

  const locked = !letter.openedAt;
  const overline = openWhenShort(letter.openWhen, letter.label);

  return (
    <ComposeScaffold
      title="Your letter"
      bottom={locked ? <StampyLine text="I’m guarding this until it opens." pose="happy" /> : undefined}
      footer={
        <>
          {locked && (
            <View style={styles.row}>
              <Button
                label="Edit"
                variant="soft"
                style={{ flex: 1 }}
                onPress={() => {
                  startEdit(letter);
                  router.push("/compose/edit");
                }}
              />
              <Button label="Delete" variant="danger" style={{ flex: 1 }} onPress={() => setConfirmDelete(true)} />
            </View>
          )}
          <Button label="Done" onPress={() => router.back()} />
        </>
      }
    >
      <RecipientHeader toId={letter.toId} openWhen={letter.openWhen} label={letter.label} />
      <View style={styles.status}>
        <Ionicons name={locked ? "lock-closed-outline" : "lock-open-outline"} size={16} color={colors.textPrimary} />
        <Text style={styles.statusText}>{locked ? "Locked" : `Opened ${longDate(letter.openedAt!)}`}</Text>
      </View>

      {letter.kind === "text" && <LetterCard overline={overline} text={letter.text ?? ""} />}
      {letter.kind === "voice" && letter.voice && (
        <>
          <VoicePlayer voice={letter.voice} />
          {!!letter.voice.transcript && (
            <>
              <Text style={styles.overline}>TRANSCRIPT</Text>
              <Text style={styles.transcript}>{letter.voice.transcript}</Text>
            </>
          )}
        </>
      )}
      {letter.kind === "photo" && letter.photo && <LetterPhoto photo={letter.photo} style={styles.photo} />}

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete this letter?"
        message={`${friend.name} won’t receive it, and it’ll be deleted from Open When for good. You can’t undo this.`}
        cancelLabel="Keep"
        destructive
        confirmLabel="Delete letter"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          deleteSent(letter.id);
          showOnLetters({ view: "Sent", notice: `Letter to ${friend.name} deleted` });
          router.back();
        }}
      />
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: spacing.sm },
  statusText: { ...type.labelSmall, color: colors.textPrimary },
  row: { flexDirection: "row", gap: spacing.sm },
  overline: { ...type.overline, color: colors.textAccent, marginTop: spacing.lg, marginBottom: spacing.xs },
  transcript: { ...type.bodyLarge, color: colors.textPrimary },
  photo: { height: 320 },
});
