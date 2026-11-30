import Ionicons from "@expo/vector-icons/Ionicons";
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { formatTime, Waveform } from "@/components/Waveform";
import type { VoiceNote } from "@/data/compose";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

// Waveform + play button for a recorded voice note.
// Recordings made in the development build are already joined into one file. Ones made in
// Expo Go can be several takes; every take gets its own player, loaded up front, so the next
// one starts the instant the last ends. If any take has no file (mic was off), the note plays
// back silently on a timer so the flow still works in testing.
export function VoicePlayer({ voice }: { voice: VoiceNote }) {
  const segments = voice.segments;
  const real = segments.length > 0 && segments.every((s) => !!s.uri);
  const duration = voice.seconds;

  const [players] = useState<AudioPlayer[]>(() => (real ? segments.map((s) => createAudioPlayer(s.uri!)) : []));
  const active = useRef(0);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  const simTime = useRef(0);

  // Seconds before the take that's playing now.
  const offsetOf = (i: number) => segments.slice(0, i).reduce((n, s) => n + s.seconds, 0);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).catch(() => {});
    const subs = players.map((p, i) =>
      p.addListener("playbackStatusUpdate", (s) => {
        if (i !== active.current) return;
        setCurrent(offsetOf(i) + s.currentTime);
        if (s.didJustFinish) {
          if (i < players.length - 1) {
            active.current = i + 1;
            players[i + 1].play(); // already loaded, so it picks up straight away
          } else {
            active.current = 0;
            players.forEach((q) => q.seekTo(0));
            setPlaying(false);
            setCurrent(0);
          }
        } else {
          setPlaying(s.playing);
        }
      }),
    );
    return () => {
      subs.forEach((s) => s.remove());
      players.forEach((p) => p.remove());
      if (tick.current) clearInterval(tick.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [players]);

  const stopSim = () => {
    if (tick.current) clearInterval(tick.current);
    tick.current = null;
    setPlaying(false);
  };

  const toggle = () => {
    setStarted(true);
    if (real) {
      const p = players[active.current];
      if (playing) p.pause();
      else p.play();
      return;
    }
    if (playing) {
      stopSim();
      return;
    }
    setPlaying(true);
    if (simTime.current >= duration) simTime.current = 0;
    tick.current = setInterval(() => {
      simTime.current += 0.1;
      if (simTime.current >= duration) {
        stopSim();
        simTime.current = 0;
        setCurrent(0);
        return;
      }
      setCurrent(simTime.current);
    }, 100);
  };

  return (
    <View>
      <Waveform
        progress={duration > 0 ? Math.min(1, current / duration) : 0}
        showTime={started}
        currentSeconds={current}
        durationSeconds={duration}
      />
      {!started && <Text style={styles.length}>{formatTime(duration)}</Text>}
      <View style={styles.playRow}>
        <Pressable
          onPress={toggle}
          accessibilityRole="button"
          accessibilityLabel={playing ? "Pause voice message" : "Play voice message"}
          style={({ pressed }) => [styles.playBtn, shadows.raised, pressed && { transform: [{ scale: 0.96 }] }]}
        >
          <Ionicons name={playing ? "pause" : "play-outline"} size={28} color={colors.textOnAction} style={!playing && { marginLeft: 4 }} />
        </Pressable>
        <Text style={styles.playLabel}>{playing ? "Pause" : "Play"}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  length: { ...type.h3, color: colors.textPrimary, textAlign: "center", marginTop: spacing.sm },
  playRow: { alignItems: "center", marginTop: spacing.md },
  playBtn: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.actionPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
  playLabel: { ...type.caption, color: colors.textSecondary, marginTop: 6 },
});
