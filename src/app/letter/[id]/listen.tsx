// Simple task, step 3: listen to the voice note, read the transcript, then Done or Delete.
// Also shows opened text letters (e.g. from a friend’s collection) as a paper card.
import Ionicons from "@expo/vector-icons/Ionicons";
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBar } from "@/components/AppBar";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { LetterCard } from "@/components/LetterCard";
import { LetterPhoto } from "@/components/LetterPhoto";
import { Stampy } from "@/components/Stampy";
import { VoicePlayer } from "@/components/VoicePlayer";
import { Waveform } from "@/components/Waveform";
import { getReceivedCollection, letterTitle } from "@/data/letters";
import { goToLetters } from "@/state/goToLetters";
import { useLetters } from "@/state/LettersContext";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

export default function ListenScreen() {
  // `back` is set when opened from a received collection, so Done returns there instead of to Letters.
  const { id, back } = useLocalSearchParams<{ id: string; back?: string }>();
  const { getLetter, deleteLetter, showOnLetters } = useLetters();
  const letter = getLetter(id);
  const collection = getReceivedCollection(letter?.collectionId);
  const exit = () => (back ? router.back() : goToLetters());

  // The friend's recording (a signed link to Supabase Storage). Recordings made in Expo Go can be
  // several takes; those play through VoicePlayer, which handles takes back to back.
  const segments = letter?.voice?.segments ?? [];
  const singleTake = segments.length === 1 && !!segments[0].uri;
  const player = useAudioPlayer(singleTake ? segments[0].uri! : null);
  const status = useAudioPlayerStatus(player);
  const [started, setStarted] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    // Play through the speaker even when the phone’s silent switch is on.
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }, []);

  useEffect(() => {
    if (status.didJustFinish) {
      player.pause();
      player.seekTo(0);
    }
  }, [status.didJustFinish, player]);

  // Android back does what Done does, so it can't land on the lock screen behind this one.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      player.pause();
      exit();
      return true;
    });
    return () => sub.remove();
  });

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
    exit();
  };

  const confirmAndDelete = () => {
    setConfirmDelete(false);
    player.pause();
    deleteLetter(letter.id);
    showOnLetters({ view: "Received", notice: `Letter from ${letter.from} deleted` });
    exit();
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
        {collection && (
          <Pressable
            onPress={() =>
              back ? router.back() : router.push({ pathname: "/received/[id]", params: { id: collection.id } })
            }
            accessibilityRole="button"
            accessibilityLabel={`Part of ${collection.name}. See all letters in this collection`}
            hitSlop={8}
            style={styles.collectionTag}
          >
            <Ionicons name="folder-open-outline" size={13} color={colors.textLink} accessible={false} />
            <Text style={styles.collectionTagText}>{collection.name}</Text>
          </Pressable>
        )}

        {letter.kind === "text" ? (
          <LetterCard overline={letterTitle(letter)} text={letter.text ?? ""} />
        ) : letter.kind === "photo" ? (
          <>
            {letter.photo?.uri ? <LetterPhoto photo={letter.photo} style={styles.photo} label={`Photo from ${letter.from}`} /> : null}
            {!!letter.text && <LetterCard overline={letterTitle(letter)} text={letter.text} />}
          </>
        ) : !singleTake && letter.voice ? (
          <>
            <VoicePlayer voice={letter.voice} />
            <Text style={styles.overline}>TRANSCRIPT</Text>
            <Text style={styles.transcript} selectable>
              {letter.transcript || "No transcript for this one. Give it a listen."}
            </Text>
          </>
        ) : (
          <>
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
                  name={playing ? "pause" : "play"}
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
          </>
        )}

        <View style={styles.stampyRow}>
          <Stampy pose={playing ? "love" : "happy"} size={80} />
          <Text style={styles.hand}>
            {playing
              ? `${letter.from} is talking.`
              : `${letter.from} ${letter.kind === "voice" ? "recorded" : letter.kind === "photo" ? "picked" : "wrote"} this just for you.`}
          </Text>
        </View>
      </ScrollView>

      <View style={styles.cta}>
        <Button label="Done" onPress={leave} accessibilityHint="Keeps this letter in your Letters" />
        <Button label="Delete letter" variant="danger" onPress={() => setConfirmDelete(true)} />
      </View>

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete this letter?"
        message="It’s deleted from Open When for good. You can’t undo this."
        cancelLabel="Keep"
        destructive
        confirmLabel="Delete letter"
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
  collectionTag: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: spacing.xxs,
    marginTop: -spacing.xs,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radius.full,
    backgroundColor: colors.actionSoft,
  },
  collectionTagText: { ...type.caption, color: colors.textLink },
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
  photo: { height: 360, marginBottom: spacing.md },
  stampyRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 13, marginTop: spacing.xl },
  hand: { ...type.hand, color: colors.textAccent, width: 183 },
  cta: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xs, gap: spacing.xs },
});
