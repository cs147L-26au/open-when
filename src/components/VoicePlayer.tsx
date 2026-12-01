import Ionicons from "@expo/vector-icons/Ionicons";
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { formatTime, MINI_BARS, Waveform } from "@/components/Waveform";
import type { VoiceNote } from "@/data/compose";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

// Waveform + play button for a recorded voice note.
// Recordings made in the development build are already joined into one file. Ones made in
// Expo Go can be several takes; every take gets its own player, loaded up front, so the next
// one starts the instant the last ends. If any take has no file (mic was off), the note plays
// back silently on a timer so the flow still works in testing.
//
// Redo and Add to recording replace the audio, so the player starts over whenever the
// recording changes: otherwise it would keep playing the old take.
type Props = {
  voice: VoiceNote;
  /** One-row version (play button, small bars, time) for Edit message. */
  compact?: boolean;
};

export function VoicePlayer({ voice, compact }: Props) {
  const version = [voice.recordedAt ?? "", voice.seconds, ...voice.segments.map((s) => s.uri ?? `silent:${s.seconds}`)].join("|");
  return <Player key={version} voice={voice} compact={compact} />;
}

function Player({ voice, compact }: Props) {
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

  // Pause when another screen covers this one (e.g. Redo recording opens the recorder),
  // so the old take doesn't keep playing into the microphone.
  const pauseRef = useRef(() => {});
  pauseRef.current = () => {
    if (real) players[active.current]?.pause();
    else stopSim();
  };
  useFocusEffect(useCallback(() => () => pauseRef.current(), []));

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

  const progress = duration > 0 ? Math.min(1, current / duration) : 0;

  if (compact) {
    const played = Math.round(progress * MINI_BARS.length);
    return (
      <View style={styles.compact}>
        <Pressable
          onPress={toggle}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={playing ? "Pause voice message" : "Play voice message"}
          style={({ pressed }) => [styles.miniBtn, pressed && { transform: [{ scale: 0.94 }] }]}
        >
          <Ionicons name={playing ? "pause" : "play"} size={20} color={colors.textOnAction} style={!playing && { marginLeft: 2 }} />
        </Pressable>
        <View style={styles.miniBars} importantForAccessibility="no-hide-descendants">
          {MINI_BARS.map((h, i) => (
            <View
              key={i}
              style={[styles.miniBar, { height: 40 * h, backgroundColor: i < played || !started ? colors.actionPrimary : colors.actionDisabled }]}
            />
          ))}
        </View>
        <Text style={styles.miniTime}>{started ? `${formatTime(current)} / ${formatTime(duration)}` : formatTime(duration)}</Text>
      </View>
    );
  }

  return (
    <View>
      <Waveform
        progress={progress}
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
  compact: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    height: 88,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.bgSunken,
    borderRadius: radius.lg,
  },
  miniBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.actionPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
  miniBars: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between", height: 40 },
  miniBar: { width: 3, borderRadius: 2 },
  miniTime: { ...type.labelSmall, color: colors.textPrimary, minWidth: 40, textAlign: "right" },
});
