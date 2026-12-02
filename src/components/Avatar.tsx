import { Image, ImageSourcePropType, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";

import { colors, fonts, radius } from "@/theme/tokens";

// Circular profile photo with initials as a fallback.
export function Avatar({ initials, source, size = 48, style, textStyle }: {
  initials: string;
  source?: ImageSourcePropType;
  size?: number;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}) {
  return (
    <View
      style={[styles.circle, { width: size, height: size }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {source ? (
        <Image source={source} style={{ width: size, height: size }} resizeMode="cover" accessibilityIgnoresInvertColors />
      ) : (
        <Text style={[styles.text, { fontSize: size >= 56 ? 18 : 13 }, textStyle]}>{initials}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { flexShrink: 0, overflow: "hidden", borderRadius: radius.full, backgroundColor: colors.accentPistachio, alignItems: "center", justifyContent: "center" },
  text: { fontFamily: fonts.sansMedium, color: colors.textPrimary },
});
