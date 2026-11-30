import Ionicons from "@expo/vector-icons/Ionicons";
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { formatTime, Waveform } from "@/components/Waveform";
import type { VoiceNote } from "@/data/compose";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

// Waveform + play button for a recorded voice note.
// A note can be several segments (after "Add to recording"); they play back to back.
// If any segment has no file (mic permission denied, so it was simulated), the whole
// note plays back silently on a timer so the flow still works in testing.
export function VoicePlayer({ voice }: { voice: VoiceNote }) {
  const segments = voice.segments;
  const real = segments.length > 0 && segments.every((s) => !!s.uri);
  const player = useAudioPlayer(real ? segments[0].uri! : null);
  const status = useAudioPlayerStatus(player);
  const [segIndex, setSegIndex] = useState(0);
  const [simTime, setSimTime] = useState(0);
  const [simPlaying, setSimPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).catch(() => {});
    return () => {
      if (tick.current) clearInterval(tick.current);
    };
  }, []);

  // When one segment ends, move straight on to the next; after the last, rewind to the start.
  // Handled in the player's status listener (not an effect) so it runs once per finish.
  const segRef = useRef(0);
  useEffect(() => {
    if (!real) return;
    const sub = player.addListener("playbackStatusUpdate", (s) => {
      if (!s.didJustFinish) return;
      const i = segRef.current;
      if (i < segments.length - 1) {
        segRef.current = i + 1;
        setSegIndex(i + 1);
        player.replace(segments[i + 1].uri!);
        player.play();
      } else {
        segRef.current = 0;
        setSegIndex(0);
        if (segments.length > 1) player.replace(segments[0].uri!);
        else player.seekTo(0);
        player.pause();
      }
    });
    return () => sub.remove();
  }, [real, player, segments]);

  const before = segments.slice(0, segIndex).reduce((sum, s) => sum + s.seconds, 0);
  const duration = voice.seconds;
  const current = real ? before + status.currentTime : simTime;
  const playing = real ? status.playing : simPlaying;

  const stopSim = () => {
    if (tick.current) clearInterval(tick.current);
    tick.current = null;
    setSimPlaying(false);
  };

  const toggle = () => {
    setStarted(true);
    if (real) {
      if (status.playing) player.pause();
      else player.play();
      return;
    }
    if (simPlaying) {
      stopSim();
      return;
    }
    setSimPlaying(true);
    let t = simTime >= duration ? 0 : simTime;
    tick.current = setInterval(() => {
      t += 0.1;
      if (t >= duration) {
        stopSim();
        setSimTime(0);
        return;
      }
      setSimTime(t);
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
