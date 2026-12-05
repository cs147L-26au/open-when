// Small haptic cues for the app's big moments. Does nothing where haptics aren't available,
// including older dev builds made before expo-haptics was added (so they don't crash).
type HapticsModule = typeof import("expo-haptics");

let Haptics: HapticsModule | null = null;
try {
  Haptics = require("expo-haptics");
} catch {
  Haptics = null;
}

/** A letter or collection went out. */
export const hapticSuccess = () => {
  Haptics?.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
};

/** A sealed letter opened. */
export const hapticOpen = () => {
  Haptics?.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
};
