// Moderate task: record a voice letter.
//   mode "new"  (default): first recording, then on to Review.
//   mode "add":  "Add to recording" — records more and joins it onto the end.
//   mode "redo": "Redo recording" — replaces the whole recording.
// While recording you can Pause, then "Continue recording" to keep adding before you’re done.
//
// Two ways to record, picked automatically:
//   • Development build: expo-speech-recognition records AND transcribes what you say, live.
//     Each take is saved as WAV, and all takes are joined into one file so playback has no gap.
//   • Expo Go (or if speech permission is denied): expo-audio records; the transcript is left
//     for the sender to type. If the mic itself is denied, a silent stand-in clip is used so a
//     usability test can still finish.
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ExpoSpeechRecognitionErrorEvent, ExpoSpeechRecognitionResultEvent } from "expo-speech-recognition";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, BackHandler, Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { RecipientHeader } from "@/components/RecipientHeader";
import { StampyLine } from "@/components/StampyLine";
import { formatTime, Waveform } from "@/components/Waveform";
import { VOICE_LIMIT_SECONDS, VoiceSegment } from "@/data/compose";
import { useCompose } from "@/state/ComposeContext";
import { getSpeech, liveTranscriptsAvailable } from "@/state/speech";
import { joinWavFiles, wavSeconds } from "@/state/wav";
import { colors, fonts, radius, shadows, spacing, type } from "@/theme/tokens";

type Phase = "idle" | "starting" | "recording" | "paused" | "saving";
type Mode = "new" | "add" | "redo";
type Engine = "speech" | "audio" | "simulated";

// Recognizer errors that just mean "you went quiet" — recording carries on.
const QUIET_ERRORS = new Set(["no-speech", "speech-timeout"]);

const joinText = (...parts: string[]) => parts.map((p) => p.trim()).filter(Boolean).join(" ");

export default function RecordVoice() {
  const params = useLocalSearchParams<{ mode?: Mode }>();
  const mode: Mode = params.mode === "add" || params.mode === "redo" ? params.mode : "new";
  const { draft, update } = useCompose();
  const existing = draft.voice;

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recState = useAudioRecorderState(recorder, 200);

  const [phase, setPhase] = useState<Phase>("idle");
  const [engine, setEngine] = useState<Engine | null>(null);
  const [clock, setClock] = useState(0); // seconds recorded in this screen (speech / simulated)
  const [liveText, setLiveText] = useState("");

  const phaseRef = useRef<Phase>("idle");
  const setPhaseBoth = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };

  // Speech engine bookkeeping.
  const takes = useRef<string[]>([]); // WAV file per recognizer session
  const committed = useRef(""); // transcript from sessions that have ended
  const finals = useRef<string[]>([]); // final phrases in the current session
  const interim = useRef("");
  const sessionActive = useRef(false);
  const stopping = useRef(false);
  const endWaiters = useRef<(() => void)[]>([]);
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null);
  const runningSince = useRef<number | null>(null);
  const banked = useRef(0);

  const seconds = engine === "audio" ? recState.durationMillis / 1000 : clock;
  const already = mode === "add" && existing ? existing.seconds : 0;

  // ---------- clock for speech + simulated recording ----------
  const startClock = () => {
    runningSince.current = Date.now();
    if (ticker.current) clearInterval(ticker.current);
    ticker.current = setInterval(() => {
      if (runningSince.current) setClock(banked.current + (Date.now() - runningSince.current) / 1000);
    }, 200);
  };
  const stopClock = () => {
    if (runningSince.current) banked.current += (Date.now() - runningSince.current) / 1000;
    runningSince.current = null;
    if (ticker.current) clearInterval(ticker.current);
    ticker.current = null;
    setClock(banked.current);
  };

  // ---------- speech engine ----------
  const showText = () => setLiveText(joinText(committed.current, ...finals.current, interim.current));

  const startSession = () => {
    const speech = getSpeech();
    if (!speech) return;
    finals.current = [];
    interim.current = "";
    sessionActive.current = true;
    speech.ExpoSpeechRecognitionModule.start({
      lang: "en-US",
      interimResults: true,
      continuous: true,
      addsPunctuation: true,
      recordingOptions: { persist: true, outputSampleRate: 16000, outputEncoding: "pcmFormatInt16" },
    });
  };

  const stopSession = () =>
    new Promise<void>((resolve) => {
      const speech = getSpeech();
      if (!speech || !sessionActive.current) return resolve();
      stopping.current = true;
      endWaiters.current.push(resolve);
      speech.ExpoSpeechRecognitionModule.stop();
      // Safety net: never hang if the recognizer doesn’t report back.
      setTimeout(resolve, 2500);
    });

  useEffect(
    () => () => {
      if (ticker.current) clearInterval(ticker.current);
    },
    [],
  );

  // ---------- starting ----------
  const startAudioEngine = async (): Promise<boolean> => {
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) return false;
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setEngine("audio");
      return true;
    } catch {
      return false;
    }
  };

  const startSimulated = () => {
    setEngine("simulated");
    startClock();
  };

  const fallBackToAudio = async () => {
    sessionActive.current = false;
    takes.current = [];
    if (!(await startAudioEngine())) startSimulated();
    setPhaseBoth("recording");
  };

  const start = async () => {
    setPhaseBoth("starting");
    const speech = getSpeech();
    if (speech && liveTranscriptsAvailable()) {
      const perm = await speech.ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (perm.granted) {
        setEngine("speech");
        startSession();
        startClock();
        setPhaseBoth("recording");
        return;
      }
    }
    await fallBackToAudio();
  };

  // Recognizer events. Registered after the start helpers so the error handler can fall back.
  useEffect(() => {
    const speech = getSpeech();
    if (!speech) return;
    const m = speech.ExpoSpeechRecognitionModule;
    const subs = [
      m.addListener("result", (e: ExpoSpeechRecognitionResultEvent) => {
        const text = e.results[0]?.transcript ?? "";
        if (e.isFinal) {
          // Some recognizers resend the whole session so far; others send just the new phrase.
          const last = finals.current[finals.current.length - 1];
          if (last && text.startsWith(last)) finals.current[finals.current.length - 1] = text;
          else if (text) finals.current.push(text);
          interim.current = "";
        } else {
          interim.current = text;
        }
        showText();
      }),
      m.addListener("audioend", (e: { uri: string | null }) => {
        if (e.uri) takes.current.push(e.uri);
      }),
      m.addListener("end", () => {
        sessionActive.current = false;
        // Keep any half-finished phrase rather than dropping it.
        committed.current = joinText(committed.current, ...finals.current, interim.current);
        finals.current = [];
        interim.current = "";
        showText();
        const wasStopping = stopping.current;
        stopping.current = false;
        endWaiters.current.splice(0).forEach((r) => r());
        // The recognizer can end on its own after a silence; keep recording if we’re still going.
        if (!wasStopping && phaseRef.current === "recording") startSession();
      }),
      m.addListener("error", (e: ExpoSpeechRecognitionErrorEvent) => {
        if (QUIET_ERRORS.has(e.error)) return;
        if (phaseRef.current === "starting") fallBackToAudio();
      }),
    ];
    return () => {
      subs.forEach((s) => s.remove());
      if (sessionActive.current) m.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- pause / continue ----------
  const pause = async () => {
    setPhaseBoth("paused");
    if (engine === "audio") recorder.pause();
    else stopClock();
    if (engine === "speech") await stopSession();
  };

  const continueRecording = () => {
    setPhaseBoth("recording");
    if (engine === "audio") {
      recorder.record();
      return;
    }
    startClock();
    if (engine === "speech") startSession();
  };

  // ---------- finishing ----------
  const finish = async () => {
    if (phaseRef.current === "saving") return;
    setPhaseBoth("saving");
    const prior: VoiceSegment[] = mode === "add" && existing ? existing.segments : [];
    let newSegments: VoiceSegment[] = [];
    let transcript = "";
    let transcribed = false;

    if (engine === "speech") {
      stopClock();
      await stopSession();
      transcribed = true;
      transcript = committed.current;
      newSegments = await Promise.all(
        takes.current.map(async (uri) => ({ uri, seconds: (await wavSeconds(uri)) ?? 0 })),
      );
    } else if (engine === "audio") {
      const length = Math.max(1, Math.round(recState.durationMillis / 1000));
      let uri: string | undefined;
      try {
        await recorder.stop();
        uri = recorder.uri ?? undefined;
      } catch {
        uri = undefined;
      }
      setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
      newSegments = [{ uri, seconds: length }];
    } else {
      stopClock();
      newSegments = [{ seconds: Math.max(1, Math.round(banked.current)) }];
    }

    // Join every WAV take (and, when adding, the existing recording) into one file for gap-free playback.
    let segments = [...prior, ...newSegments].filter((s) => s.seconds > 0 || s.uri);
    const allWav = segments.length > 1 && segments.every((s) => s.uri?.toLowerCase().endsWith(".wav"));
    if (allWav) {
      const joined = await joinWavFiles(segments.map((s) => s.uri!));
      if (joined) segments = [{ uri: joined.uri, seconds: joined.seconds }];
    }
    const total = segments.reduce((n, s) => n + s.seconds, 0);

    const keepTranscript = mode === "add" && existing ? existing.transcript : "";
    update({
      voice: {
        segments,
        seconds: Math.max(1, Math.round(total)),
        transcript: joinText(keepTranscript, transcript),
        transcribed: mode === "add" && existing ? existing.transcribed && transcribed : transcribed,
        recordedAt: Date.now(),
      },
    });
    // Add and redo were opened from Review (or Edit letter), so return there.
    if (mode === "new") router.replace("/compose/voice-review");
    else router.back();
  };

  // Stop automatically at the 3-minute limit.
  useEffect(() => {
    if (phase === "recording" && already + seconds >= VOICE_LIMIT_SECONDS) finish();
  });

  const title = phase === "recording" ? "Recording…" : phase === "paused" ? "Paused" : "Voice letter";

  let say = "Say it like you would in person.";
  if (mode === "add") say = "I’ll add this on!";
  if (mode === "redo") say = "Take two. I’m listening.";
  if (phase === "paused") say = "Keep going, or tap Done.";

  let note = `Up to ${VOICE_LIMIT_SECONDS / 60} minutes.`;
  if (mode === "add" && existing) note = `Adds to the end of your ${formatTime(existing.seconds)} recording.`;
  if (mode === "redo" && existing) note = `Replaces your ${formatTime(existing.seconds)} recording.`;

  const recordingNow = phase === "recording";
  // Leaving mid-take (app bar back or Android back) asks first, like the other compose screens.
  const [confirmLeave, setConfirmLeave] = useState(false);
  const inTake = phase === "recording" || phase === "paused";
  const leave = () => {
    if (phase === "saving") return;
    if (!inTake) return router.back();
    if (recordingNow) pause();
    setConfirmLeave(true);
  };
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      leave();
      return true;
    });
    return () => sub.remove();
  });
  const showLive = engine === "speech" && phase !== "idle";

  return (
    <ComposeScaffold
      title={title}
      onBack={leave}
      overlay={
        <ConfirmDialog
          visible={confirmLeave}
          title="Discard this recording?"
          message="What you’ve recorded so far won’t be saved. You can’t undo this."
          cancelLabel="Keep recording"
          destructive
          confirmLabel="Discard"
          onCancel={() => setConfirmLeave(false)}
          onConfirm={() => {
            setConfirmLeave(false);
            router.back();
          }}
        />
      }
      bottom={recordingNow || phase === "saving" ? undefined : <StampyLine text={say} pose={phase === "paused" ? "happy" : "wave"} />}
      footer={phase === "paused" ? <Button label="Done" onPress={finish} /> : undefined}
    >
      <RecipientHeader toId={draft.toId} openWhen={draft.openWhen} />
      <Waveform progress={0} showTime={false} currentSeconds={0} durationSeconds={0} live={recordingNow} idle={phase === "idle" || phase === "starting"} />

      <Text style={[styles.timer, recordingNow && { color: colors.textAccent }]} accessibilityLiveRegion="polite">
        {formatTime(seconds)}
      </Text>

      <View style={styles.controls}>
        {phase === "saving" || phase === "starting" ? (
          <View style={[styles.big, { opacity: 0.6 }]}>
            <ActivityIndicator color={colors.textOnAction} />
          </View>
        ) : recordingNow ? (
          <BigButton icon="stop" label="Stop" onPress={finish} />
        ) : phase === "paused" ? (
          <BigButton icon="mic" label="Continue recording" onPress={continueRecording} />
        ) : (
          <BigButton icon="mic" label="Record" onPress={start} />
        )}
        {phase === "saving" && <Text style={styles.bigLabel}>Saving…</Text>}
      </View>

      {recordingNow && <Button label="Pause" variant="text" onPress={pause} style={{ marginTop: spacing.sm }} />}
      {phase === "idle" && <Text style={styles.note}>{note}</Text>}
      {engine === "simulated" && phase !== "idle" && (
        <Text style={styles.note}>Microphone is off, so this recording is a silent stand-in.</Text>
      )}

      {showLive && (
        <View style={styles.live}>
          <Text style={styles.liveLabel}>TRANSCRIPT</Text>
          <Text style={[styles.liveText, !liveText && { color: colors.textPlaceholder }]}>
            {liveText || (recordingNow ? "Listening…" : "Nothing heard yet.")}
          </Text>
        </View>
      )}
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
  bigLabel: { ...type.caption, color: colors.textSecondary, marginTop: 6, textAlign: "center" },
  note: { ...type.caption, color: colors.textSecondary, textAlign: "center", marginTop: spacing.md },
  live: { marginTop: spacing.lg },
  liveLabel: { ...type.overline, color: colors.textAccent, marginBottom: spacing.xxs },
  liveText: { ...type.bodyLarge, color: colors.textPrimary },
});
