// Moderate task: choose a photo from the (built-in) library.
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { ComposeScaffold } from "@/components/ComposeScaffold";
import { SAMPLE_PHOTO_COUNT, SamplePhoto } from "@/components/SamplePhoto";
import { useCompose } from "@/state/ComposeContext";
import { radius } from "@/theme/tokens";

export default function PhotoLibrary() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { update } = useCompose();
  const pick = (sample: number) => {
    update({ photo: { sample } });
    if (from === "edit") {
      router.dismissTo("/compose/edit");
      return;
    }
    // Replace the library so Back from review returns to the camera, not the grid.
    router.replace({ pathname: "/compose/photo-review", params: { from: "camera" } });
  };
  return (
    <ComposeScaffold title="Choose a photo">
      <View style={styles.grid}>
        {Array.from({ length: SAMPLE_PHOTO_COUNT }, (_, i) => (
          <Pressable
            key={i}
            onPress={() => pick(i)}
            accessibilityRole="button"
            accessibilityLabel={`Photo ${i + 1}`}
            style={({ pressed }) => [styles.tile, pressed && { opacity: 0.8 }]}
          >
            <SamplePhoto index={i} style={StyleSheet.absoluteFill} />
          </Pressable>
        ))}
      </View>
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tile: { width: "32%", aspectRatio: 1, borderRadius: radius.lg, overflow: "hidden" },
});
