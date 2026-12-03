import { Image, ImageStyle, StyleProp } from "react-native";

// Stampy, the time-capsule keeper. Art cropped from the Figma "Components" sprite sheet.
const POSES = {
  sleeping: require("../../assets/images/stampy-sleeping.png"),
  happy: require("../../assets/images/stampy-happy.png"),
  wave: require("../../assets/images/stampy-wave.png"),
  love: require("../../assets/images/stampy-love.png"),
};

export type StampyPose = keyof typeof POSES;

export function Stampy({
  pose,
  size,
  style,
}: {
  pose: StampyPose;
  /** Height in points; width follows the art’s aspect ratio. */
  size: number;
  style?: StyleProp<ImageStyle>;
}) {
  return (
    <Image
      source={POSES[pose]}
      style={[{ height: size, width: size * 1.05 }, style]}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
      accessible={false}
    />
  );
}
