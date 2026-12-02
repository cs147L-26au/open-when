import { requireOptionalNativeModule } from "expo";
import type * as ExpoImagePicker from "expo-image-picker";
import { Alert, Platform } from "react-native";

import type { PhotoChoice } from "@/data/compose";

type PickerLib = typeof ExpoImagePicker;

let lib: PickerLib | null | undefined;

// expo-image-picker is a native module that older development builds don't include.
// Load it only if it's there, so importing this file never crashes the app.
function getPicker(): PickerLib | null {
  if (lib !== undefined) return lib;
  lib = null;
  if (Platform.OS !== "web" && !requireOptionalNativeModule("ExponentImagePicker")) return lib;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    lib = require("expo-image-picker") as PickerLib;
  } catch {
    lib = null;
  }
  return lib;
}

/**
 * Opens the phone's photo picker (camera roll). Returns null if the person cancels.
 * Uses the system picker, so on iOS 14+ and Android 13+ no photo-library permission prompt is needed.
 */
export async function pickFromCameraRoll({ square = false }: { square?: boolean } = {}): Promise<PhotoChoice | null> {
  const ImagePicker = getPicker();
  if (!ImagePicker) {
    Alert.alert("Photos aren’t available", "This version of the app can’t open your photos yet. Try the newest build.");
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.8,
    allowsEditing: square,
    ...(square ? { aspect: [1, 1] as [number, number] } : {}),
  });
  if (result.canceled || !result.assets?.length) return null;
  const a = result.assets[0];
  return { uri: a.uri, width: a.width, height: a.height };
}
