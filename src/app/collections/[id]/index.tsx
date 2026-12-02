// Complex task: Collection (Figma "Collection – empty", "– 1 message", "Sent collection", "Collection options").
// The messages in one collection. Add more, edit or delete them, then send the whole thing.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ActionSheet } from "@/components/ActionSheet";
import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { StampyLine } from "@/components/StampyLine";
import { Toast } from "@/components/Toast";
import { Collection, CollectionMessage, collectionOverline } from "@/data/collections";
import { getFriend, openWhenShort } from "@/data/compose";
import { shortDate } from "@/data/letters";
import { useCollections } from "@/state/CollectionsContext";
import { useCompose } from "@/state/ComposeContext";
import { colors, radius, spacing, type } from "@/theme/tokens";

export default function CollectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getCollection, sendCollection, deleteCollection, deleteMessage, notice, showNotice } = useCollections();
  const { startCollectionMessage, startCollectionEdit } = useCompose();
  const [options, setOptions] = useState(false);
  const [confirmSend, setConfirmSend] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<CollectionMessage | null>(null);
  const collection = getCollection(id);
  const friend = getFriend(collection?.toId);
  // Render nothing (not a Redirect) while the screen animates away after a delete.
  if (!collection || !friend) return null;

  const sent = !!collection.sentAt;
  const empty = collection.messages.length === 0;

  const addMessage = () => {
    startCollectionMessage(collection.id, collection.toId);
    router.push({ pathname: "/collections/[id]/add", params: { id: collection.id } });
  };

  const editMessage = (m: CollectionMessage) => {
    startCollectionEdit(collection.id, collection.toId, m);
    router.push("/compose/edit");
  };

  return (
    <ComposeScaffold
      title="Collection"
      right={
        <Pressable onPress={() => setOptions(true)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Collection options">
          <Ionicons name="ellipsis-horizontal" size={24} color={colors.iconDefault} />
        </Pressable>
      }
      overlay={<Toast message={notice} bottom={sent ? 100 : 156} />}
      footer={
        <>
          <Button label="Add message" icon="add" variant="outline" onPress={addMessage} />
          {!sent && (
            <Button
              label="Send collection"
              disabled={empty}
              onPress={() => setConfirmSend(true)}
              accessibilityHint={empty ? "Add a message first" : undefined}
            />
          )}
        </>
      }
    >
      <Text style={styles.title} accessibilityRole="header">
        {collection.name}
      </Text>
      <Text style={styles.to}>To {friend.name}</Text>
      <Text style={styles.overline}>{collectionOverline(collection)}</Text>

      <View style={{ gap: spacing.xs }}>
        {collection.messages.map((m) => (
          <MessageRow
            key={m.id}
            collection={collection}
            message={m}
            onEdit={() => editMessage(m)}
            onDelete={() => setPendingDelete(m)}
          />
        ))}
      </View>

      {!sent && (
        <View style={{ marginTop: spacing.md }}>
          <StampyLine
            text={empty ? "Add a message for each moment they’ll need you." : "Send the collection when you’re ready!"}
            pose={empty ? "wave" : "happy"}
          />
        </View>
      )}

      <ActionSheet
        visible={options}
        caption={`${collection.name} · to ${friend.name}`}
        onDismiss={() => setOptions(false)}
        actions={[
          {
            label: "Edit name or recipient",
            onPress: () => {
              setOptions(false);
              router.push({ pathname: "/collections/[id]/edit", params: { id: collection.id } });
            },
          },
          {
            label: "Delete collection",
            tone: "danger",
            onPress: () => {
              setOptions(false);
              setConfirmDelete(true);
            },
          },
          { label: "Cancel", onPress: () => setOptions(false) },
        ]}
      />

      <ConfirmDialog
        visible={confirmSend}
        overline="READY?"
        title="Send this collection?"
        message="Each message unlocks on its own day or mood. You can still view, edit, or delete it after it’s sent."
        confirmLabel="Send"
        onCancel={() => setConfirmSend(false)}
        onConfirm={() => {
          setConfirmSend(false);
          sendCollection(collection.id);
          router.replace({ pathname: "/collections/[id]/sent", params: { id: collection.id } });
        }}
      />

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete this collection?"
        message={
          sent
            ? "Messages that are still locked for your recipient won’t be delivered. You can’t undo this."
            : "Its messages are deleted too. You can’t undo this."
        }
        cancelLabel="Keep"
        confirmLabel="Delete"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          deleteCollection(collection.id);
          showNotice("Collection deleted");
          router.dismissTo("/collections");
        }}
      />

      <ConfirmDialog
        visible={!!pendingDelete}
        title="Delete this message?"
        message={
          sent
            ? `${friend.name} won’t receive it, and it’ll be deleted from Open When for good. You can’t undo this.`
            : "It’s removed from this collection and deleted from Open When for good. You can’t undo this."
        }
        cancelLabel="Keep"
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteMessage(collection.id, pendingDelete.id);
          setPendingDelete(null);
          showNotice("Message deleted");
        }}
      />
    </ComposeScaffold>
  );
}

type RowProps = {
  collection: Collection;
  message: CollectionMessage;
  onEdit: () => void;
  onDelete: () => void;
};

// Lead with the opening condition; the message itself is shown after tapping.
function MessageRow({ collection, message: m, onEdit, onDelete }: RowProps) {
  const locked = !m.openedAt;
  const [title, time] = openWhenShort(m.openWhen).split(" · ");
  const detail = m.openedAt ? `Opened ${shortDate(m.openedAt)}` : time;
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() =>
          router.push({ pathname: "/collections/[id]/message/[messageId]", params: { id: collection.id, messageId: m.id } })
        }
        accessibilityRole="button"
        accessibilityLabel={`${title}${detail ? `. ${detail}` : ""}`}
        accessibilityHint="Opens the message"
        style={({ pressed }) => [styles.messageTarget, pressed && { backgroundColor: colors.bgSunken }]}
      >
        <Text style={styles.preview} numberOfLines={2}>
          {title}
        </Text>
        {detail && <Text style={styles.detail}>{detail}</Text>}
      </Pressable>
      {locked && (
        <>
          <IconAction icon="trash-outline" label="Delete" onPress={onDelete} />
          <IconAction icon="create-outline" label="Edit" onPress={onEdit} />
        </>
      )}
    </View>
  );
}

function IconAction({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={`${label} message`}
      style={({ pressed }) => [styles.action, pressed && { opacity: 0.6 }]}
    >
      <Ionicons name={icon} size={22} color={colors.iconDefault} />
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { ...type.h2, color: colors.textPrimary },
  to: { ...type.body, color: colors.textPrimary, marginTop: 2 },
  overline: { ...type.overline, color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.xs },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.lg,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.xs,
  },
  messageTarget: { flex: 1, minWidth: 0, minHeight: 44, justifyContent: "center" },
  preview: { ...type.body, fontSize: 16, fontFamily: type.labelSmall.fontFamily, color: colors.textPrimary },
  detail: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
  action: { alignItems: "center", justifyContent: "center", width: 48, minHeight: 44, gap: 2 },
  actionLabel: { ...type.caption, fontSize: 11, color: colors.textSecondary },
});
