import * as ImagePicker from "expo-image-picker";

import type { PhotoChoice } from "@/data/compose";

/**
 * Opens the phone's photo picker (camera roll). Returns null if the person cancels.
 * Uses the system picker, so on iOS 14+ and Android 13+ no photo-library permission prompt is needed.
 */
export async function pickFromCameraRoll(): Promise<PhotoChoice | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.8,
    allowsEditing: false,
  });
  if (result.canceled || !result.assets?.length) return null;
  const a = result.assets[0];
  return { uri: a.uri, width: a.width, height: a.height };
}
