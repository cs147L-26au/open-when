// Complex task, step 2: Add message (Figma "Add message", "– date picked", "– mood picked", "· Photo selected"…).
// Pick when it opens and the format, then write, record, or snap it on the same screens as the
// moderate task. Their review screens say "Add to collection" because the compose target is set.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { BackHandler, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ChoiceChip } from "@/components/ChoiceChip";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { getFriend, openWhenSummary } from "@/data/compose";
import type { LetterKind } from "@/data/letters";
import { useCollections } from "@/state/CollectionsContext";
import { useCompose } from "@/state/ComposeContext";
import { colors, spacing, type } from "@/theme/tokens";

const FORMATS: { kind: LetterKind; label: string }[] = [
  { kind: "photo", label: "Photo" },
  { kind: "voice", label: "Voice" },
  { kind: "text", label: "Text" },
];

export default function AddMessage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getCollection } = useCollections();
  const { draft, update, discard } = useCompose();
  const [leaving, setLeaving] = useState(false);
  const collection = getCollection(id);
  const friend = getFriend(collection?.toId);

  const started = !!(draft.openWhen || draft.kind || draft.text.trim() || draft.voice || draft.photo);
  const leave = () => (started ? setLeaving(true) : router.back());

  // Android back button gets the same "Discard this message?" check as the app bar.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      leave();
      return true;
    });
    return () => sub.remove();
  });

  if (!collection || !friend) return null;

  const next = () => {
    if (draft.kind === "text") router.push("/compose/text");
    else if (draft.kind === "voice") router.push(draft.voice ? "/compose/voice-review" : "/compose/voice");
    else router.push(draft.photo ? "/compose/photo-review" : "/compose/photo");
  };

  return (
    <ComposeScaffold
      title="Add message"
      onBack={leave}
      footer={draft.openWhen && draft.kind ? <Button label="Continue" onPress={next} /> : undefined}
    >
      <View style={styles.summary}>
        <Text style={styles.collection}>{collection.name}</Text>
        <Text style={styles.to}>To {friend.name}</Text>
      </View>

      <View style={{ gap: spacing.md }}>
        <View>
          <Text style={styles.label}>Open when…</Text>
          <View style={styles.row}>
            <ChoiceChip label="On a date" selected={draft.openWhen?.type === "date"} onPress={() => router.push("/compose/date")} />
            <ChoiceChip label="In a mood" selected={draft.openWhen?.type === "mood"} onPress={() => router.push("/compose/mood")} />
          </View>
          {draft.openWhen && <Text style={styles.when}>{openWhenSummary(friend, draft.openWhen)}</Text>}
        </View>

        {draft.openWhen && (
          <View>
            <Text style={styles.label}>Message format</Text>
            <View style={styles.row}>
              {FORMATS.map((f) => (
                <ChoiceChip key={f.kind} label={f.label} selected={draft.kind === f.kind} onPress={() => update({ kind: f.kind })} />
              ))}
            </View>
          </View>
        )}
      </View>

      <ConfirmDialog
        visible={leaving}
        overline="NOT ADDED YET"
        title="Discard this message?"
        message={`It won’t be added to ${collection.name}. You can’t undo this.`}
        cancelLabel="Keep editing"
        confirmLabel="Discard"
        onCancel={() => setLeaving(false)}
        onConfirm={() => {
          setLeaving(false);
          discard();
          router.back();
        }}
      />
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  summary: { marginBottom: spacing.md },
  collection: { ...type.labelSmall, color: colors.textPrimary },
  to: { ...type.caption, color: colors.textAccent, marginTop: 2 },
  label: { ...type.labelSmall, color: colors.textPrimary, marginBottom: 6 },
  row: { flexDirection: "row", gap: spacing.sm },
  when: { ...type.labelSmall, color: colors.textAccent, marginTop: spacing.xs },
});
