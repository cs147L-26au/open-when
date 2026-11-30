import { StyleSheet, Text, View } from "react-native";

import { colors, fonts, radius } from "@/theme/tokens";

// Pistachio circle with initials (Figma "Avatar"). 40pt in lists, 64pt on profiles.
export function Avatar({ initials, size = 40 }: { initials: string; size?: number }) {
  return (
    <View
      style={[styles.circle, { width: size, height: size }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text style={[styles.text, { fontSize: size >= 56 ? 18 : 13 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { borderRadius: radius.full, backgroundColor: colors.accentPistachio, alignItems: "center", justifyContent: "center" },
  text: { fontFamily: fonts.sansMedium, color: colors.textPrimary },
});
