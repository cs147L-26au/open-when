import { Image, StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import type { PhotoChoice } from "@/data/compose";
import { colors, radius } from "@/theme/tokens";

// A photo attached to a letter, cropped to fill its frame.
export function LetterPhoto({ photo, style, label = "Your photo" }: { photo: PhotoChoice; style?: StyleProp<ViewStyle>; label?: string }) {
  return (
    <View style={[styles.frame, style]}>
      <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel={label} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: "hidden", borderRadius: radius.lg, backgroundColor: colors.accentChestnutSoft },
});
