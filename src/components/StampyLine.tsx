import { StyleSheet, Text, View } from "react-native";

import { Stampy, StampyPose } from "@/components/Stampy";
import { colors, spacing, type } from "@/theme/tokens";

// Stampy beside a handwritten line, used at the bottom of the compose screens.
export function StampyLine({ text, pose = "wave", size = 76 }: { text: string; pose?: StampyPose; size?: number }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`Stampy says: ${text}`} accessibilityLiveRegion="polite">
      <Stampy pose={pose} size={size} />
      <Text style={styles.hand}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm, paddingVertical: spacing.xs },
  hand: { ...type.hand, color: colors.textAccent, width: 180 },
});
