import { useEffect, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";

import { colors, radius, type } from "@/theme/tokens";

// Bar heights (0–1) traced from the Figma waveform so the shape matches the mock-up.
const BARS = [
  0.25, 0.4, 0.55, 0.35, 0.7, 0.5, 0.85, 0.6, 1, 0.75, 0.45, 0.9, 0.65, 0.8, 0.5, 0.95, 0.6, 0.4, 0.75,
  0.55, 0.85, 0.45, 0.65, 0.35, 0.5, 0.3, 0.2,
];

/** Smaller set of bars for one-row previews (Edit message). Same shape as the big waveform. */
export const MINI_BARS = [0.3, 0.5, 0.7, 0.45, 0.85, 0.6, 1, 0.75, 0.5, 0.9, 0.65, 0.8, 0.5, 0.95, 0.6, 0.4, 0.75, 0.55, 0.85, 0.45, 0.65, 0.35, 0.5, 0.3];

type Props = {
  /** 0–1 share of the clip that has played. */
  progress: number;
  showTime: boolean;
  currentSeconds: number;
  durationSeconds: number;
  /** Bars bounce while recording. */
  live?: boolean;
  /** Flat, faded bars before anything has been recorded. */
  idle?: boolean;
};

export function Waveform({ progress, showTime, currentSeconds, durationSeconds, live, idle }: Props) {
  const playedBars = Math.round(progress * BARS.length);
  if (live) return <LiveBars />;
  return (
    <View
      style={styles.card}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Voice note"
      accessibilityValue={{ min: 0, max: Math.round(durationSeconds), now: Math.round(currentSeconds) }}
    >
      <View style={styles.bars}>
        {BARS.map((h, i) => (
          <View
            key={i}
            style={[
              styles.bar,
              { height: idle ? 4 : 64 * h },
              showTime && i >= playedBars && { backgroundColor: colors.borderDefault },
              idle && { backgroundColor: colors.borderDefault },
            ]}
          />
        ))}
      </View>
      {showTime && (
        <Text style={styles.time}>
          {formatTime(currentSeconds)} / {formatTime(durationSeconds)}
        </Text>
      )}
    </View>
  );
}

// Recording state: each bar breathes on its own offset so it reads as live audio.
function LiveBars() {
  const [anims] = useState(() => BARS.map(() => new Animated.Value(0)));
  useEffect(() => {
    const loops = anims.map((a, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay((i * 97) % 400),
          Animated.timing(a, { toValue: 1, duration: 380, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(a, { toValue: 0, duration: 380, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
      ),
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [anims]);
  return (
    <View style={styles.card} accessible accessibilityLabel="Recording">
      <View style={styles.bars}>
        {BARS.map((h, i) => (
          <Animated.View
            key={i}
            style={[
              styles.bar,
              { height: 64 * h, transform: [{ scaleY: anims[i].interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }] },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

export function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const styles = StyleSheet.create({
  card: {
    height: 112,
    borderRadius: radius.lg,
    backgroundColor: colors.bgSunken,
    alignItems: "center",
    justifyContent: "center",
  },
  bars: { flexDirection: "row", alignItems: "center", gap: 4, height: 64 },
  bar: { width: 4, borderRadius: 2, backgroundColor: colors.actionPrimary },
  time: { ...type.caption, color: colors.textSecondary, marginTop: 6 },
});
