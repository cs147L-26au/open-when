// Complex task: Move message (Figma "Move message", "· Drafts selected", "· Birthday week selected").
// Take a message out of a draft collection: back to your letter Drafts, into another draft
// collection, or into a brand-new one.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { messageCount, messageDetail, messagePreview } from "@/data/collections";
import { getFriend, PROTOTYPE_TODAY } from "@/data/compose";
import { useCollections } from "@/state/CollectionsContext";
import { useLetters } from "@/state/LettersContext";
import { colors, radius, spacing, type } from "@/theme/tokens";

const DRAFTS = "drafts";

export default function MoveMessage() {
  const { id, messageId } = useLocalSearchParams<{ id: string; messageId: string }>();
  const { collections, getCollection, moveMessage, deleteMessage, showNotice } = useCollections();
  const { saveDraft } = useLetters();
  const [choice, setChoice] = useState<string | null>(null);
  const collection = getCollection(id);
  const message = collection?.messages.find((m) => m.id === messageId);
  const friend = getFriend(collection?.toId);
  if (!collection || !message || !friend) return null;

  // Other collections that haven't been sent yet.
  const targets = collections.filter((c) => c.id !== collection.id && !c.sentAt);

  const backToCollection = (notice: string) => {
    showNotice(notice);
    router.dismissTo({ pathname: "/collections/[id]", params: { id: collection.id } });
  };

  const move = () => {
    if (choice === DRAFTS) {
      const { id: _id, openedAt: _opened, createdAt, ...content } = message;
      saveDraft({ ...content, text: content.text ?? "", toId: collection.toId, id: `draft-${message.id}`, savedAt: PROTOTYPE_TODAY, createdAt });
      deleteMessage(collection.id, message.id);
      backToCollection("Moved to Drafts");
      return;
    }
    const target = getCollection(choice ?? undefined);
    if (!target) return;
    moveMessage(collection.id, message.id, target.id);
    backToCollection(`Moved to ${target.name}`);
  };

  return (
    <ComposeScaffold title="Move message" footer={<Button label="Move" disabled={!choice} onPress={move} />}>
      <Text style={styles.label}>Moving</Text>
      <Text style={styles.preview} numberOfLines={1}>
        {messagePreview(message)}
      </Text>
      <Text style={styles.detail}>{messageDetail(friend, message)}</Text>

      <Text style={[styles.label, { marginTop: spacing.lg }]}>Move to</Text>
      <View style={{ gap: spacing.xs }}>
        <Option
          title="Drafts"
          subtitle="Out of this collection, still a draft"
          selected={choice === DRAFTS}
          onPress={() => setChoice(DRAFTS)}
        />
        {targets.map((c) => (
          <Option
            key={c.id}
            title={c.name}
            subtitle={`To ${getFriend(c.toId)?.name ?? "a friend"} · ${messageCount(c.messages.length)}`}
            selected={choice === c.id}
            onPress={() => setChoice(c.id)}
          />
        ))}
        <Option
          title="New collection…"
          selected={false}
          onPress={() =>
            router.push({
              pathname: "/collections/new",
              params: { to: collection.toId, moveFrom: collection.id, moveMessage: message.id },
            })
          }
        />
      </View>
    </ComposeScaffold>
  );
}

function Option({ title, subtitle, selected, onPress }: { title: string; subtitle?: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      style={({ pressed }) => [styles.option, selected && styles.optionOn, pressed && !selected && { backgroundColor: colors.bgSunken }]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.optionTitle, selected && { color: colors.textOnAction }]}>{title}</Text>
        {subtitle && <Text style={[styles.optionSub, selected && { color: colors.textOnAction }]}>{subtitle}</Text>}
      </View>
      {selected && <Ionicons name="checkmark" size={22} color={colors.textOnAction} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: { ...type.labelSmall, fontFamily: type.body.fontFamily, color: colors.textSecondary, marginBottom: 6 },
  preview: { ...type.bodyLarge, color: colors.textPrimary },
  detail: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
  option: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  optionOn: { backgroundColor: colors.bgInverse, borderColor: colors.bgInverse },
  optionTitle: { ...type.bodyLarge, color: colors.textPrimary },
  optionSub: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
});
