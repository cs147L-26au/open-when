// Moderate task: take or choose a photo.
// The camera is simulated so the task runs in Expo Go without permissions;
// "Take photo" picks one of the built-in sample photos.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { RecipientHeader } from "@/components/RecipientHeader";
import { SAMPLE_PHOTO_COUNT } from "@/components/SamplePhoto";
import { StampyLine } from "@/components/StampyLine";
import { useCompose } from "@/state/ComposeContext";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

export default function TakePhoto() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const fromEdit = from === "edit";
  const { draft, update } = useCompose();
  const [flash] = useState(() => new Animated.Value(0));

  const snap = () => {
    flash.setValue(1);
    Animated.timing(flash, { toValue: 0, duration: 380, useNativeDriver: true }).start(() => {
      update({ photo: { sample: Math.floor(Math.random() * SAMPLE_PHOTO_COUNT) } });
      if (fromEdit) router.back();
      else router.push({ pathname: "/compose/photo-review", params: { from: "camera" } });
    });
  };

  return (
    <ComposeScaffold title="Photo message" bottom={<StampyLine text="Snap something that'll make them smile." />}>
      <RecipientHeader toId={draft.toId} openWhen={draft.openWhen} />
      <View style={styles.camera} accessible accessibilityLabel="Camera preview">
        <View style={styles.frame} />
        <Ionicons name="camera-outline" size={32} color={colors.bgCanvas} />
        <Text style={styles.cameraText}>Camera preview</Text>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: "#ffffff", opacity: flash }]} />
      </View>

      <View style={{ alignItems: "center", marginTop: spacing.md }}>
        <Pressable
          onPress={snap}
          accessibilityRole="button"
          accessibilityLabel="Take photo"
          style={({ pressed }) => [styles.shutter, shadows.raised, pressed && { transform: [{ scale: 0.96 }] }]}
        >
          <Ionicons name="camera-outline" size={28} color={colors.textOnAction} />
        </Pressable>
        <Text style={styles.shutterLabel}>Take photo</Text>
      </View>

      <Button label="Choose from photos" variant="text" onPress={() => router.push({ pathname: "/compose/library", params: { from: fromEdit ? "edit" : "camera" } })} style={{ marginTop: spacing.sm }} />
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  camera: {
    height: 240,
    borderRadius: radius.lg,
    backgroundColor: colors.bgInverse,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    overflow: "hidden",
  },
  frame: {
    ...StyleSheet.absoluteFill,
    margin: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "rgba(255, 253, 249, 0.35)",
  },
  cameraText: { ...type.body, color: colors.bgCanvas },
  shutter: { width: 72, height: 72, borderRadius: radius.full, backgroundColor: colors.actionPrimary, alignItems: "center", justifyContent: "center" },
  shutterLabel: { ...type.caption, color: colors.textSecondary, marginTop: 6 },
});
