// Moderate task, step 1: New letter. Pick a friend, when it opens, and the format.
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { BackHandler, StyleSheet, Text, View } from "react-native";

import { ActionDialog } from "@/components/ActionDialog";
import { Button } from "@/components/Button";
import { ChoiceChip } from "@/components/ChoiceChip";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { Dropdown } from "@/components/Dropdown";
import { StampyLine } from "@/components/StampyLine";
import { getFriend, hasContent, openWhenSummary } from "@/data/compose";
import type { LetterKind } from "@/data/letters";
import { useCompose } from "@/state/ComposeContext";
import { useFriends } from "@/state/FriendsContext";
import { useLetters } from "@/state/LettersContext";
import { colors, spacing, type } from "@/theme/tokens";

const FORMATS: { kind: LetterKind; label: string }[] = [
  { kind: "photo", label: "Photo" },
  { kind: "voice", label: "Voice" },
  { kind: "text", label: "Text" },
];

export default function NewMessage() {
  const { draft, update, editingId, draftId, saveAsDraft, discard } = useCompose();
  const { showOnLetters } = useLetters();
  const [toError, setToError] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const friend = getFriend(draft.toId);
  const { friends } = useFriends();
  // Your friends, plus whoever a resumed draft was already addressed to.
  const toOptions = [...friends.map((f) => f.id), ...(draft.toId && !friends.some((f) => f.id === draft.toId) ? [draft.toId] : [])];

  const leave = () => {
    if (editingId || !hasContent(draft)) {
      router.back();
      return;
    }
    setLeaving(true);
  };

  // Android back button gets the same "Leave this letter?" check as the app bar.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      leave();
      return true;
    });
    return () => sub.remove();
  });

  const pickWhen = (type: "date" | "mood") => {
    if (!friend) {
      setToError(true);
      return;
    }
    router.push(type === "date" ? "/compose/date" : "/compose/mood");
  };

  const next = () => {
    if (draft.kind === "text") router.push("/compose/text");
    else if (draft.kind === "voice") router.push(draft.voice ? "/compose/voice-review" : "/compose/voice");
    else router.push(draft.photo ? "/compose/photo-review" : "/compose/photo");
  };

  let say = "Pick a friend to get started.";
  if (toError) say = "Who’s it for? Tap the To field.";
  else if (friend && !draft.openWhen) say = `Nice! Now, when should ${friend.name} open it?`;
  else if (friend && !draft.kind) say = "How do you want to say it?";
  else if (friend) say = "Ready when you are.";

  return (
    <ComposeScaffold
      title={editingId ? "Edit letter" : "New letter"}
      onBack={leave}
      bottom={<StampyLine text={say} pose={draft.kind ? "happy" : "wave"} />}
      footer={draft.openWhen && draft.kind ? <Button label="Continue" onPress={next} /> : undefined}
    >
      <View style={{ gap: spacing.md }}>
        <View>
          <Dropdown
            label="To"
            value={draft.toId ?? ""}
            options={toOptions}
            getLabel={(id) => getFriend(id)?.name ?? id}
            placeholder="Choose a friend"
            error={toError}
            containerStyle={{}}
            inline
            onChange={(id) => {
              setToError(false);
              update({ toId: id });
            }}
          />
          {toError && (
            <Text style={styles.error} accessibilityRole="alert">
              Pick who it’s for first, then choose when it opens.
            </Text>
          )}
        </View>

        <View>
          <Text style={styles.label}>Open when…</Text>
          <View style={styles.row}>
            <ChoiceChip label="On a date" selected={draft.openWhen?.type === "date"} onPress={() => pickWhen("date")} />
            <ChoiceChip label="In a mood" selected={draft.openWhen?.type === "mood"} onPress={() => pickWhen("mood")} />
          </View>
          {friend && draft.openWhen && <Text style={styles.summary}>{openWhenSummary(friend, draft.openWhen)}</Text>}
        </View>

        {draft.openWhen && (
          <View>
            <Text style={styles.label}>Letter format</Text>
            <View style={styles.row}>
              {FORMATS.map((f) => (
                <ChoiceChip key={f.kind} label={f.label} selected={draft.kind === f.kind} onPress={() => update({ kind: f.kind })} />
              ))}
            </View>
          </View>
        )}
      </View>

      <ActionDialog
        visible={leaving}
        overline="NOT SENT YET"
        title="Leave this letter?"
        message={
          draftId
            ? `Save your changes to this draft, or delete it for good. ${friend?.name ?? "Your friend"} won’t see anything until you send.`
            : `Save it as a draft to finish later, or discard it. ${friend?.name ?? "Your friend"} won’t see anything until you send.`
        }
        onDismiss={() => setLeaving(false)}
        actions={[
          {
            label: "Save draft",
            tone: "primary",
            onPress: () => {
              setLeaving(false);
              saveAsDraft();
              showOnLetters({ view: "Sent", notice: "Draft saved" });
              router.dismissTo("/letters");
            },
          },
          {
            // Discarding a resumed draft deletes it, so say so.
            label: draftId ? "Delete draft" : "Discard",
            tone: "danger",
            onPress: () => {
              setLeaving(false);
              discard();
              router.back();
            },
          },
          { label: "Keep editing", onPress: () => setLeaving(false) },
        ]}
      />
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  label: { ...type.labelSmall, color: colors.textPrimary, marginBottom: 6 },
  row: { flexDirection: "row", gap: spacing.sm },
  summary: { ...type.labelSmall, color: colors.textAccent, marginTop: spacing.xs },
  error: { ...type.labelSmall, color: colors.danger, marginTop: spacing.xs },
});
