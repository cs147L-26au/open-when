// Small haptic cues for the app's big moments. Silently does nothing where haptics aren't available.
import * as Haptics from "expo-haptics";

/** A letter or collection went out. */
export const hapticSuccess = () => {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
};

/** A sealed letter opened. */
export const hapticOpen = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
};
