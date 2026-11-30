import { StyleProp, View, ViewStyle } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

// Built-in "camera roll" for the prototype: simple illustrated scenes drawn with SVG,
// so the photo flow works in Expo Go with no image-picker permissions.
// Swap for expo-image-picker when you want real photos.
const PALETTES = [
  ["#f4c9a8", "#e08a5f", "#9d5b3d", "#5c3a28"],
  ["#cfe3df", "#7fb2ab", "#2f6e6f", "#0b3a3c"],
  ["#f7e3c4", "#e9b872", "#ad9661", "#6b5444"],
  ["#f2d4d0", "#d98c86", "#a85a54", "#5f2e2b"],
  ["#dfe6f0", "#9fb3cf", "#5a7499", "#2c3e5c"],
  ["#efe6c8", "#c7b878", "#7d8c4f", "#3d4a26"],
];

export const SAMPLE_PHOTO_COUNT = 12;

export function SamplePhoto({ index, style }: { index: number; style?: StyleProp<ViewStyle> }) {
  const [a, b, c, d] = PALETTES[index % PALETTES.length];
  const scene = index % 4;
  return (
    <View style={[{ overflow: "hidden" }, style]} accessible accessibilityRole="image" accessibilityLabel={`Sample photo ${index + 1}`}>
      <Svg width="100%" height="100%" viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice">
        <Rect width={320} height={320} fill={a} />
        {scene === 0 && (
          <>
            <Circle cx={210} cy={95} r={38} fill={b} />
            <Path d="M0 220 Q90 150 170 205 T320 180 V320 H0z" fill={c} />
            <Path d="M0 260 Q110 210 200 255 T320 240 V320 H0z" fill={d} />
          </>
        )}
        {scene === 1 && (
          <>
            <Circle cx={160} cy={190} r={56} fill={b} />
            <Rect y={190} width={320} height={130} fill={c} />
            <Path d="M70 230h70M180 250h80M110 275h60" stroke={a} strokeWidth={4} opacity={0.6} />
          </>
        )}
        {scene === 2 && (
          <>
            <Path d="M0 240 L90 120 L160 210 L220 140 L320 250 V320 H0z" fill={c} />
            <Path d="M90 120 L112 150 L70 150z" fill={a} />
            <Circle cx={250} cy={70} r={22} fill={b} />
          </>
        )}
        {scene === 3 &&
          [0, 1, 2, 3, 4, 5, 6].map((k) => (
            <Path
              key={k}
              d={`M${40 + k * 40} ${215 + (k % 2) * 30} v95`}
              stroke={d}
              strokeWidth={4}
            />
          ))}
        {scene === 3 &&
          [0, 1, 2, 3, 4, 5, 6].map((k) => (
            <Circle key={`f${k}`} cx={40 + k * 40} cy={200 + (k % 2) * 30} r={18 + (k % 3) * 6} fill={k % 2 ? b : c} />
          ))}
      </Svg>
    </View>
  );
}
