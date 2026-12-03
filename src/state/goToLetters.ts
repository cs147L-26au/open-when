import { router } from "expo-router";

/**
 * Leaves the simple task (lock screen → letter → listen) for the Letters tab. Clears that history
 * first, so swiping back or Android back on Letters can’t land on the fake lock screen.
 */
export function goToLetters() {
  if (router.canDismiss()) router.dismissAll();
  router.replace("/letters");
}
