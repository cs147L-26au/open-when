// expo-camera is a native module. An older development build (like our first TestFlight build)
// doesn't include it, and importing it there crashes the whole app at startup.
// This loader checks first, so the photo screen can fall back to "Choose from photos" instead.
import { requireOptionalNativeModule } from "expo";
import type * as ExpoCamera from "expo-camera";
import { Platform } from "react-native";

type CameraLib = typeof ExpoCamera;

let lib: CameraLib | null | undefined;

export function getCamera(): CameraLib | null {
  if (lib !== undefined) return lib;
  lib = null;
  if (Platform.OS !== "web" && !requireOptionalNativeModule("ExpoCamera")) return lib;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    lib = require("expo-camera") as CameraLib;
  } catch {
    lib = null;
  }
  return lib;
}
