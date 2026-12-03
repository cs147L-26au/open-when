// Live speech-to-text for voice letters, via expo-speech-recognition.
// It’s a native module, so it only exists in a development build — not in Expo Go or on web.
// This loader checks first, so the app still runs everywhere (just without live transcripts).
import { requireOptionalNativeModule } from "expo";
import type * as SpeechRecognition from "expo-speech-recognition";
import { Platform } from "react-native";

type SpeechLib = typeof SpeechRecognition;

let lib: SpeechLib | null | undefined;

export function getSpeech(): SpeechLib | null {
  if (lib !== undefined) return lib;
  lib = null;
  if (Platform.OS === "web") return lib;
  if (!requireOptionalNativeModule("ExpoSpeechRecognition")) return lib; // Expo Go
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    lib = require("expo-speech-recognition") as SpeechLib;
  } catch {
    lib = null;
  }
  return lib;
}

/** True when this build can record and transcribe at the same time (dev build, iOS or Android 13+). */
export function liveTranscriptsAvailable(): boolean {
  const s = getSpeech();
  if (!s) return false;
  try {
    return s.ExpoSpeechRecognitionModule.supportsRecording() && s.ExpoSpeechRecognitionModule.isRecognitionAvailable();
  } catch {
    return false;
  }
}
