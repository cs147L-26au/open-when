import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

import { colors, fonts, radius, shadows } from "@/theme/tokens";

const W = 300;
const H = 190;

type Props = {
  /** When true, the wax seal cracks and the letter slides up out of the envelope. */
  opening?: boolean;
  peekText?: string;
};

export function Envelope({ opening = false, peekText }: Props) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!opening) return;
    Animated.timing(progress, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [opening, progress]);

  const sealScale = progress.interpolate({ inputRange: [0, 0.35, 1], outputRange: [1, 1.15, 0.2] });
  const sealOpacity = progress.interpolate({ inputRange: [0, 0.4, 0.6], outputRange: [1, 1, 0] });
  const sealRotate = progress.interpolate({ inputRange: [0, 0.4], outputRange: ["0deg", "-12deg"] });
  const letterY = progress.interpolate({ inputRange: [0, 0.35, 1], outputRange: [60, 60, -22] });
  const letterOpacity = progress.interpolate({ inputRange: [0, 0.35, 0.5], outputRange: [0, 0, 1] });

  return (
    <View style={styles.wrap} accessible accessibilityLabel={opening ? "Envelope opening" : "Sealed envelope"}>
      <View style={[styles.body, shadows.soft]}>
        <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <Rect x={1} y={1} width={W - 2} height={H - 2} rx={14} fill={colors.envelope} stroke={colors.borderAccent} strokeWidth={1.5} />
          <Path d={`M3 6 L${W / 2} ${H * 0.58} L${W - 3} 6`} stroke={colors.borderAccent} strokeWidth={1.5} fill="none" />
        </Svg>
      </View>

      {/* Once the seal breaks, the letter fades in and rises to peek over the top edge (Figma "2b Seal breaks"). */}
      <Animated.View
        style={[styles.letter, { opacity: letterOpacity, transform: [{ translateY: letterY }] }]}
      >
        <Text style={styles.peek} numberOfLines={1}>
          {peekText}
        </Text>
        <View style={[styles.line, { width: "86%" }]} />
        <View style={[styles.line, { width: "62%" }]} />
      </Animated.View>

      <Animated.View
        style={[
          styles.seal,
          { opacity: sealOpacity, transform: [{ scale: sealScale }, { rotate: sealRotate }] },
        ]}
      >
        <Ionicons name="heart-outline" size={22} color={colors.textOnAction} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: W, height: H, alignSelf: "center" },
  body: { position: "absolute", top: 0, left: 0, width: W, height: H, borderRadius: 14, backgroundColor: colors.envelope },
  letter: {
    position: "absolute",
    left: 24,
    right: 24,
    top: 0,
    height: 100,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 10,
    ...shadows.soft,
  },
  peek: { fontFamily: fonts.hand, fontSize: 22, lineHeight: 24, color: colors.textPrimary },
  line: { height: 3, borderRadius: 2, backgroundColor: colors.borderDefault },
  seal: {
    position: "absolute",
    left: W / 2 - 28,
    top: H * 0.58 - 28,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#c4513f",
  },
});
