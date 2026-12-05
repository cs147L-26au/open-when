// Simple task, step 2: the letter "on the mat". Open breaks the seal, Not now leaves it for later.
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { Envelope } from "@/components/Envelope";
import { Stampy } from "@/components/Stampy";
import { useLetters } from "@/state/LettersContext";
import { colors, spacing, type } from "@/theme/tokens";
import { isDateLocked } from "@/data/letters";
import { goToLetters } from "@/state/goToLetters";
import { hapticOpen } from "@/state/haptics";

const OPENING_MS = 1600;

export default function LetterOnTheMat() {
  // `back` is set when opened from a received collection, so leaving returns there.
  // `open` is set after "Open it now" on a locked feeling letter: the envelope opens by itself.
  const { id, back, open: openNow } = useLocalSearchParams<{ id: string; back?: string; open?: string }>();
  const { getLetter, markOpened } = useLetters();
  const letter = getLetter(id);
  const [opening, setOpening] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    if (openNow && letter && !isDateLocked(letter)) open();
    // Once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Date letters can’t be opened before their day.
  if (!letter || isDateLocked(letter)) return <Redirect href="/letters" />;
  // A feeling letter opened early, before Stampy brought it.
  const early = letter.status === "locked";
  const forWhen = letter.openWhen.startsWith("you ") ? `for when ${letter.openWhen}` : `for ${letter.openWhen}`;

  const open = () => {
    setOpening(true);
    hapticOpen();
    timer.current = setTimeout(() => {
      markOpened(letter.id);
      router.replace({ pathname: "/letter/[id]/listen", params: back ? { id: letter.id, back } : { id: letter.id } });
    }, OPENING_MS);
  };

  // "Not now" keeps the letter sealed and drops the user in their Letters inbox (HE #6).
  const notNow = () => (back ? router.back() : goToLetters());

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          From {letter.from}
        </Text>
        <Envelope opening={opening} peekText={letter.peek} />
        <Text style={styles.status} accessibilityLiveRegion="polite">
          {opening ? "Opening your letter…" : early ? `Sealed · ${forWhen}` : `Ready to open · for ${letter.openWhen}`}
        </Text>
      </View>

      <View style={styles.stampy}>
        <Text style={styles.hand}>{opening ? "Ta-da!" : early ? "Open it whenever you need it." : `${letter.from} left this for you!`}</Text>
        <Stampy pose="wave" size={136} />
      </View>

      <View style={styles.cta}>
        <Button
          label={opening ? "Opening…" : early ? "Open it now" : "Open"}
          onPress={open}
          disabled={opening}
          accessibilityHint="Breaks the seal and plays the letter"
        />
        {!opening && (
          <Button label={early ? "Save it for later" : "Not now"} variant="text" onPress={notNow} accessibilityHint="Keeps it sealed in your Letters" />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgCanvas },
  content: { paddingTop: spacing.xxl, paddingHorizontal: spacing.lg, gap: spacing.lg, alignItems: "center" },
  title: { ...type.h1, color: colors.textPrimary, textAlign: "center" },
  status: { ...type.bodyLarge, color: colors.textSecondary, textAlign: "center" },
  stampy: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.xxs },
  // Full width + centered: Android measures the Caveat font too narrow when the text shrink-wraps,
  // which cut off the last word ("…left this for you!").
  hand: { ...type.hand, color: colors.textAccent, alignSelf: "stretch", textAlign: "center", paddingHorizontal: spacing.lg },
  cta: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xs, gap: spacing.xs, minHeight: 112, justifyContent: "flex-end" },
});
