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

const OPENING_MS = 1600;

export default function LetterOnTheMat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getLetter, markOpened } = useLetters();
  const letter = getLetter(id);
  const [opening, setOpening] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  if (!letter) return <Redirect href="/letters" />;

  const open = () => {
    setOpening(true);
    timer.current = setTimeout(() => {
      markOpened(letter.id);
      router.replace({ pathname: "/letter/[id]/listen", params: { id: letter.id } });
    }, OPENING_MS);
  };

  // "Not now" keeps the letter sealed and drops the user in their Letters inbox (HE #6).
  const notNow = () => router.replace("/letters");

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          From {letter.from}
        </Text>
        <Envelope opening={opening} peekText={letter.peek} />
        <Text style={styles.status} accessibilityLiveRegion="polite">
          {opening ? "Opening your letter…" : `Ready to open · for ${letter.openWhen}`}
        </Text>
      </View>

      <View style={styles.stampy}>
        <Text style={styles.hand}>{opening ? "Ta-da!" : `${letter.from} left this for you!`}</Text>
        <Stampy pose="wave" size={136} />
      </View>

      <View style={styles.cta}>
        <Button
          label={opening ? "Opening…" : "Open"}
          onPress={open}
          disabled={opening}
          accessibilityHint="Breaks the seal and plays the letter"
        />
        {!opening && <Button label="Not now" variant="text" onPress={notNow} accessibilityHint="Keeps it sealed in your Letters" />}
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
  hand: { ...type.hand, color: colors.textAccent },
  cta: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xs, gap: spacing.xs, minHeight: 112, justifyContent: "flex-end" },
});
