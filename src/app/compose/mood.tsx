// Moderate task: choose the feeling that unlocks a letter. Hi-fi version of the Figma "Choose a mood" preview.
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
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

  const pick = (mood: Mood) => {
    update({ openWhen: { type: "mood", mood } });
    setTimeout(() => router.back(), 200);
  };

  const Possessive = friend.possessive.charAt(0).toUpperCase() + friend.possessive.slice(1);

  return (
    <ComposeScaffold title="Choose a mood">
      <Text style={styles.title} accessibilityRole="header">
        When should {friend.name}’s ring alert {friend.object}?
      </Text>
      <Text style={styles.body}>{Possessive} Open When ring unlocks this message when it senses this feeling.</Text>
      {MOODS.map((mood) => {
        const on = mood === selected;
        return (
          <Pressable
            key={mood}
            onPress={() => pick(mood)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            style={({ pressed }) => [styles.option, on && styles.optionOn, pressed && { backgroundColor: colors.bgSunken }]}
          >
            <Text style={styles.optionText}>{moodLabel(friend, mood)}</Text>
            {on ? (
              <Ionicons name="checkmark" size={22} color={colors.bgInverse} />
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
  optionOn: { borderColor: colors.bgInverse, backgroundColor: colors.accentChestnutSoft },
  optionText: { ...type.body, color: colors.textPrimary },
});
