// Simple task, step 3: listen to the voice note, read the transcript, then Done or Delete.
import Ionicons from "@expo/vector-icons/Ionicons";
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBar } from "@/components/AppBar";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Stampy } from "@/components/Stampy";
import { Waveform } from "@/components/Waveform";
import { useLetters } from "@/state/LettersContext";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

// Placeholder recording (macOS text-to-speech). Replace this file with a real voice note.
const PRI_AUDIO = require("../../../../assets/audio/pri-first-day.m4a");

export default function ListenScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getLetter, deleteLetter, showOnLetters } = useLetters();
  const letter = getLetter(id);

  const player = useAudioPlayer(PRI_AUDIO);
  const status = useAudioPlayerStatus(player);
  const [started, setStarted] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    // Play through the speaker even when the phone's silent switch is on.
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }, []);

  useEffect(() => {
    if (status.didJustFinish) {
      player.pause();
      player.seekTo(0);
    }
  }, [status.didJustFinish, player]);

  if (!letter) return <Redirect href="/letters" />;

  const toggle = () => {
    if (status.playing) {
      player.pause();
    } else {
      setStarted(true);
      player.play();
    }
  };

  const leave = () => {
    player.pause();
    router.replace("/letters");
  };

  const confirmAndDelete = () => {
    setConfirmDelete(false);
    player.pause();
    deleteLetter(letter.id);
    showOnLetters({ view: "Received", notice: `Letter from ${letter.from} deleted` });
    router.replace("/letters");
  };

  const duration = status.duration || 0;
  const progress = duration > 0 ? status.currentTime / duration : 0;
  const playing = status.playing;

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <AppBar title={`From ${letter.from}`} onBack={leave} divider />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.context}>{letter.openWhenContext}</Text>

        <Waveform
          progress={progress}
          showTime={started}
          currentSeconds={status.currentTime}
          durationSeconds={duration}
        />

        <View style={styles.playRow}>
          <Pressable
            onPress={toggle}
            accessibilityRole="button"
            accessibilityLabel={playing ? "Pause voice note" : "Play voice note"}
            style={({ pressed }) => [styles.playBtn, shadows.raised, pressed && { transform: [{ scale: 0.96 }] }]}
          >
            <Ionicons
              name={playing ? "pause" : "play-outline"}
              size={28}
              color={colors.textOnAction}
              style={!playing && { marginLeft: 4 }}
            />
          </Pressable>
          <Text style={styles.playLabel}>{playing ? "Pause" : "Play"}</Text>
        </View>

        <Text style={styles.overline}>TRANSCRIPT</Text>
        <Text style={styles.transcript} selectable>
          {letter.transcript}
        </Text>

        <View style={styles.stampyRow}>
          <Stampy pose={playing ? "love" : "happy"} size={80} />
          <Text style={styles.hand}>
            {playing ? `${letter.from} is talking.` : `${letter.from} recorded this just for you.`}
          </Text>
        </View>
      </ScrollView>

      <View style={styles.cta}>
        <Button label="Done" onPress={leave} accessibilityHint="Keeps this letter in your Letters" />
        <Button label="Delete letter" variant="text" onPress={() => setConfirmDelete(true)} />
      </View>

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete this letter?"
        message="It will be removed from Open When for good. You can't get it back."
        confirmLabel="Delete"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={confirmAndDelete}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgCanvas },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg },
  context: { ...type.body, color: colors.textSecondary, textAlign: "center", marginBottom: spacing.md },
  playRow: { alignItems: "center", marginTop: spacing.md, marginBottom: spacing.md },
  playBtn: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.actionPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
  playLabel: { ...type.caption, color: colors.textSecondary, marginTop: 6 },
  overline: { ...type.overline, color: colors.textAccent, marginBottom: spacing.xs },
  transcript: { ...type.bodyLarge, color: colors.textPrimary },
  stampyRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 13, marginTop: spacing.xl },
  hand: { ...type.hand, color: colors.textAccent, width: 183 },
  cta: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xs, gap: spacing.xs },
});
