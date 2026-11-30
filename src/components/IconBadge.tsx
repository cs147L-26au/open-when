import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { StyleSheet, View } from "react-native";

import { colors, radius } from "@/theme/tokens";

type Props = { icon: keyof typeof Ionicons.glyphMap | "ring"; size?: number; round?: boolean };

// Small camel tile holding an icon (Settings cards) or a round one (empty states).
export function IconBadge({ icon, size = 40, round }: Props) {
  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: round ? radius.full : radius.md }]}>
      {icon === "ring" ? (
        <MaterialCommunityIcons name="ring" size={size * 0.55} color={colors.textPrimary} />
      ) : (
        <Ionicons name={icon} size={size * 0.55} color={colors.textPrimary} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { backgroundColor: colors.actionSoft, alignItems: "center", justifyContent: "center" },
});
