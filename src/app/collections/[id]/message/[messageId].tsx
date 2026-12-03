// Complex task: view one message in a collection (Figma "View message", "View message (draft collection)").
// Draft collections can edit, move, or delete it; sent ones can edit or delete it until it’s opened.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { LetterCard } from "@/components/LetterCard";
import { LetterPhoto } from "@/components/LetterPhoto";
import { RecipientHeader } from "@/components/RecipientHeader";
import { StampyLine } from "@/components/StampyLine";
import { VoicePlayer } from "@/components/VoicePlayer";
import { getFriend, longDate, openWhenShort } from "@/data/compose";
import { useCollections } from "@/state/CollectionsContext";
import { useCompose } from "@/state/ComposeContext";
import { colors, spacing, type } from "@/theme/tokens";

export default function ViewCollectionMessage() {
  const { id, messageId } = useLocalSearchParams<{ id: string; messageId: string }>();
  const { getCollection, deleteMessage, showNotice } = useCollections();
  const { startCollectionEdit } = useCompose();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const collection = getCollection(id);
  const message = collection?.messages.find((m) => m.id === messageId);
  const friend = getFriend(collection?.toId);
  // Render nothing while the screen animates away after a delete or move.
  if (!collection || !message || !friend) return null;

  const sent = !!collection.sentAt;
  const locked = !message.openedAt;

  let status = "Draft · not sent yet";
  if (sent) status = locked ? "Not opened yet" : `Opened ${longDate(message.openedAt!)}`;

  return (
    <ComposeScaffold
      title="Your letter"
      bottom={
        locked ? (
          <StampyLine text={sent ? "I’m guarding this until it opens." : "Still yours until you send."} pose="happy" />
        ) : undefined
      }
      footer={
        <>
          {locked && (
            <View style={styles.row}>
              <Button
                label="Edit"
                variant="soft"
                style={{ flex: 1 }}
                onPress={() => {
                  startCollectionEdit(collection.id, collection.toId, message);
                  router.push("/compose/edit");
                }}
              />
              {!sent && (
                <Button
                  label="Move"
                  variant="soft"
                  style={{ flex: 1 }}
                  onPress={() => router.push({ pathname: "/collections/[id]/move", params: { id: collection.id, messageId: message.id } })}
                />
              )}
              <Button label="Delete" variant="danger" style={{ flex: 1 }} onPress={() => setConfirmDelete(true)} />
            </View>
          )}
          <Button label="Done" onPress={() => router.back()} />
        </>
      }
    >
      <RecipientHeader toId={collection.toId} openWhen={message.openWhen} />
      <View style={styles.status}>
        {sent && <Ionicons name={locked ? "lock-closed-outline" : "lock-open-outline"} size={16} color={colors.textPrimary} />}
        <Text style={styles.statusText}>{status}</Text>
      </View>

      {message.kind === "text" && <LetterCard overline={openWhenShort(message.openWhen)} text={message.text ?? ""} />}
      {message.kind === "voice" && message.voice && (
        <>
          <VoicePlayer voice={message.voice} />
          {!!message.voice.transcript && (
            <>
              <Text style={styles.overline}>TRANSCRIPT</Text>
              <Text style={styles.transcript}>{message.voice.transcript}</Text>
            </>
          )}
        </>
      )}
      {message.kind === "photo" && message.photo && <LetterPhoto photo={message.photo} style={styles.photo} />}

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete this letter?"
        message={
          sent
            ? `${friend.name} won’t receive it, and it’ll be deleted from Open When for good. You can’t undo this.`
            : "It’s removed from this collection and deleted from Open When for good. You can’t undo this."
        }
        cancelLabel="Keep"
        destructive
        confirmLabel="Delete letter"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          deleteMessage(collection.id, message.id);
          showNotice(`Letter to ${friend.name} deleted`);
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
