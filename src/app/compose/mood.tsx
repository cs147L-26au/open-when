// Moderate task: choose the feeling that unlocks a letter. Hi-fi version of the Figma "Choose a mood" preview.
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import { useRef } from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { ComposeScaffold } from "@/components/ComposeScaffold";
import { getFriend, Mood, moodLabel, MOODS } from "@/data/compose";
import { useCompose } from "@/state/ComposeContext";
import { colors, radius, spacing, type } from "@/theme/tokens";

export default function ChooseMood() {
  const { draft, update } = useCompose();
  const friend = getFriend(draft.toId);
  const selected = draft.openWhen?.type === "mood" ? draft.openWhen.mood : undefined;
  if (!friend) return null;

  // One pick per visit: a quick second tap would run back() twice and leave New letter too.
  const picked = useRef(false);
  const pick = (mood: Mood) => {
    if (picked.current) return;
    picked.current = true;
    update({ openWhen: { type: "mood", mood } });
    setTimeout(() => router.back(), 200);
  };

  return (
    <ComposeScaffold title="Choose a mood">
      <Text style={styles.title} accessibilityRole="header">
        When should {friend.name}’s ring alert them?
      </Text>
      <Text style={styles.body}>Their Open When ring unlocks this letter when it senses this feeling.</Text>
      {MOODS.map((mood) => {
        const on = mood === selected;
        return (
          <Pressable
            key={mood}
            onPress={() => pick(mood)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            style={({ pressed }) => [styles.option, on && styles.optionOn, pressed && !on && { backgroundColor: colors.bgSunken }]}
          >
            <Text style={[styles.optionText, on && { color: colors.textOnAction }]}>{moodLabel(mood)}</Text>
            {on ? (
              <Ionicons name="checkmark" size={22} color={colors.textOnAction} />
            ) : (
              <MaterialCommunityIcons name="ring" size={22} color={colors.textPrimary} />
            )}
          </Pressable>
        );
      })}
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  title: { ...type.h2, color: colors.textPrimary, marginBottom: spacing.xs },
  body: { ...type.body, color: colors.textSecondary, marginBottom: spacing.md },
  option: {
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xs,
  },
  // Selected matches the other choice controls (chips, filters, Move): filled teal, light text.
  optionOn: { borderColor: colors.bgInverse, backgroundColor: colors.bgInverse },
  optionText: { ...type.body, color: colors.textPrimary },
});
