// Moderate task: record a voice letter.
//   mode "new"  (default): first recording, then on to Review.
//   mode "add":  "Add to recording" — records another segment and tacks it onto the end.
//   mode "redo": "Redo recording" — replaces the whole recording.
// While recording you can Pause, then "Continue recording" to keep adding before you're done.
// Uses the real microphone through expo-audio. If permission is denied (or recording fails),
// it falls back to a simulated recording so a usability test can still finish the task.
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { RecipientHeader } from "@/components/RecipientHeader";
import { StampyLine } from "@/components/StampyLine";
import { formatTime, Waveform } from "@/components/Waveform";
import { ADDED_TRANSCRIPT, getFriend, sampleTranscript, VOICE_LIMIT_SECONDS } from "@/data/compose";
import { useCompose } from "@/state/ComposeContext";
import { colors, fonts, radius, shadows, spacing, type } from "@/theme/tokens";

type Phase = "idle" | "recording" | "paused";
type Mode = "new" | "add" | "redo";

export default function RecordVoice() {
  const params = useLocalSearchParams<{ mode?: Mode }>();
  const mode: Mode = params.mode === "add" || params.mode === "redo" ? params.mode : "new";
  const { draft, update } = useCompose();
  const friend = getFriend(draft.toId);
  const existing = draft.voice;
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recState = useAudioRecorderState(recorder, 200);

  const [phase, setPhase] = useState<Phase>("idle");
  const [simulated, setSimulated] = useState(false);
  const [simSeconds, setSimSeconds] = useState(0);
  const simTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishing = useRef(false);

  const seconds = simulated ? simSeconds : recState.durationMillis / 1000;
  // In add mode the 3-minute limit counts what's already recorded.
  const already = mode === "add" && existing ? existing.seconds : 0;

  const clearSim = () => {
    if (simTimer.current) clearInterval(simTimer.current);
    simTimer.current = null;
  };
  const runSim = () => {
    clearSim();
    simTimer.current = setInterval(() => setSimSeconds((s) => s + 0.2), 200);
  };

  useEffect(() => clearSim, []);

  const start = async () => {
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) throw new Error("Microphone permission denied");
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setSimulated(false);
    } catch {
      setSimulated(true);
      setSimSeconds(0);
      runSim();
    }
    setPhase("recording");
  };

  const pause = () => {
    if (simulated) clearSim();
    else recorder.pause();
    setPhase("paused");
  };

  const continueRecording = () => {
    if (simulated) runSim();
    else recorder.record();
    setPhase("recording");
  };

  const finish = async () => {
    if (finishing.current) return;
    finishing.current = true;
    const take = { uri: undefined as string | undefined, seconds: Math.max(1, Math.round(seconds)) };
    if (simulated) clearSim();
    else {
      try {
        await recorder.stop();
        take.uri = recorder.uri ?? undefined;
      } catch {
        take.uri = undefined;
      }
      setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
    }

    if (mode === "add" && existing) {
      update({
        voice: {
          segments: [...existing.segments, take],
          seconds: existing.seconds + take.seconds,
          transcript: `${existing.transcript} ${ADDED_TRANSCRIPT}`,
        },
      });
    } else {
      update({
        voice: {
          segments: [take],
          seconds: take.seconds,
          // Keep a transcript the person already edited; otherwise use the Wizard-of-Oz sample.
          transcript: existing?.transcript ?? (friend ? sampleTranscript(friend) : ""),
        },
      });
    }
    // Add and redo were opened from Review (or Edit message), so return there.
    if (mode === "new") router.replace("/compose/voice-review");
    else router.back();
  };

  // Stop automatically at the 3-minute limit.
  useEffect(() => {
    if (phase === "recording" && already + seconds >= VOICE_LIMIT_SECONDS) finish();
  });

  const title = phase === "recording" ? "Recording…" : phase === "paused" ? "Paused" : "Voice message";

  let say = "Say it like you would in person.";
  if (mode === "add") say = "I'll add this on!";
  if (mode === "redo") say = "Take two. I'm listening.";
  if (phase === "paused") say = "Keep going, or tap Done.";

  let note = `Up to ${VOICE_LIMIT_SECONDS / 60} minutes.`;
  if (mode === "add" && existing) note = `Adds to the end of your ${formatTime(existing.seconds)} recording.`;
  if (mode === "redo" && existing) note = `Replaces your ${formatTime(existing.seconds)} recording.`;

  return (
    <ComposeScaffold
      title={title}
      bottom={phase === "recording" ? undefined : <StampyLine text={say} pose={phase === "paused" ? "happy" : "wave"} />}
      footer={phase === "paused" ? <Button label="Done" onPress={finish} /> : undefined}
    >
      <RecipientHeader toId={draft.toId} openWhen={draft.openWhen} />
      <Waveform progress={0} showTime={false} currentSeconds={0} durationSeconds={0} live={phase === "recording"} idle={phase === "idle"} />

      <Text style={[styles.timer, phase === "recording" && { color: colors.textAccent }]} accessibilityLiveRegion="polite">
        {formatTime(seconds)}
      </Text>

      <View style={styles.controls}>
        {phase === "recording" ? (
          <BigButton icon="stop" label="Stop" onPress={finish} />
        ) : phase === "paused" ? (
          <BigButton icon="mic" label="Continue recording" onPress={continueRecording} />
        ) : (
          <BigButton icon="mic" label="Record" onPress={start} />
        )}
      </View>

      {phase === "recording" && <Button label="Pause" variant="text" onPress={pause} style={{ marginTop: spacing.sm }} />}
      {phase === "idle" && <Text style={styles.note}>{note}</Text>}
      {simulated && phase !== "idle" && <Text style={styles.note}>Microphone is off, so this recording is simulated.</Text>}
    </ComposeScaffold>
  );
}

function BigButton({ icon, label, onPress }: { icon: "mic" | "stop"; label: string; onPress: () => void }) {
  return (
    <View style={{ alignItems: "center" }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [styles.big, shadows.raised, pressed && { transform: [{ scale: 0.96 }] }]}
      >
        <Ionicons name={icon} size={30} color={colors.textOnAction} />
      </Pressable>
      <Text style={styles.bigLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  timer: { fontFamily: fonts.sansMedium, fontSize: 24, lineHeight: 30, color: colors.textPrimary, textAlign: "center", marginTop: spacing.md, fontVariant: ["tabular-nums"] },
  controls: { alignItems: "center", marginTop: spacing.md },
  big: { width: 72, height: 72, borderRadius: radius.full, backgroundColor: colors.actionPrimary, alignItems: "center", justifyContent: "center" },
  bigLabel: { ...type.caption, color: colors.textSecondary, marginTop: 6 },
  note: { ...type.caption, color: colors.textSecondary, textAlign: "center", marginTop: spacing.md },
});
