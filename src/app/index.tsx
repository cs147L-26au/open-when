// Simple task, step 1: a recreated phone lock screen with a notification from Open When.
// We fake the lock screen in-app so every usability-test participant sees the same start,
// in Expo Go or the dev build, without notification permissions.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Stampy } from "@/components/Stampy";
import { useLetters } from "@/state/LettersContext";
import { colors, fonts, radius, shadows, spacing, type } from "@/theme/tokens";
import { goToLetters } from "@/state/goToLetters";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(t);
  }, []);
  const h = now.getHours() % 12 || 12;
  const m = String(now.getMinutes()).padStart(2, "0");
  return { time: `${h}:${m}`, date: `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}` };
}

export default function LockScreen() {
  const { time, date } = useClock();
  const { letters } = useLetters();
  // The newest letter that's ready to open (letters are newest first).
  const letter = letters.find((l) => l.status === "ready");
  const hasNewLetter = !!letter;
  const notifBody = letter ? `Open ${letter.opensOn ? "on" : "when"} ${letter.openWhen}` : "";

  const openLetter = () => {
    if (letter) router.push({ pathname: "/letter/[id]", params: { id: letter.id } });
    else goToLetters();
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <View style={styles.clock}>
        <Text style={styles.time} accessibilityRole="header">
          {time}
        </Text>
        <Text style={styles.date}>{date}</Text>
      </View>

      <Pressable style={styles.middle} onPress={openLetter} accessibilityRole="button" accessibilityLabel="Wake Stampy and open your letter">
        <Stampy pose="sleeping" size={184} />
        <Text style={styles.caption}>
          {hasNewLetter ? "Stampy is guarding a letter for you." : "Stampy is napping."}
        </Text>
        {hasNewLetter && <Text style={styles.caption}>Tap to wake them up.</Text>}
      </Pressable>

      {hasNewLetter ? (
        <Pressable
          onPress={openLetter}
          accessibilityRole="button"
          accessibilityLabel={`Notification: Letter from ${letter?.from}. ${notifBody}.`}
          style={({ pressed }) => [styles.notification, shadows.raised, pressed && { opacity: 0.92 }]}
        >
          <View style={styles.iconBubble}>
            <Stampy pose="happy" size={34} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.notifTitle}>Letter from {letter?.from}</Text>
            <Text style={styles.notifBody} numberOfLines={1}>{notifBody}</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={colors.textPrimary} />
        </Pressable>
      ) : (
        <Pressable onPress={goToLetters} style={styles.unlock} accessibilityRole="button">
          <Text style={styles.unlockText}>Go to Open When</Text>
        </Pressable>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgInverse, paddingHorizontal: spacing.md },
  clock: { alignItems: "center", paddingTop: spacing.xxl },
  time: { fontFamily: fonts.serifSemiBold, fontSize: 76, lineHeight: 84, color: colors.bgCanvas, letterSpacing: -1 },
  date: { ...type.bodyLarge, color: colors.bgCanvas, marginTop: spacing.xxs },
  middle: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 },
  caption: { ...type.hand, color: colors.bgCanvas, textAlign: "center" },
  notification: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  iconBubble: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accentChestnutSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  notifTitle: { ...type.h3, fontSize: 16, color: colors.textPrimary },
  notifBody: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
  unlock: { alignSelf: "center", padding: spacing.md, marginBottom: spacing.md },
  unlockText: { ...type.button, color: colors.bgCanvas },
});
