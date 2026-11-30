// Settings tab: its own stack so sub-screens keep the tab bar (as in the Figma).
import { Stack } from "expo-router";

import { colors } from "@/theme/tokens";

export default function SettingsLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bgCanvas } }} />;
}
