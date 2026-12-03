// Moderate task: take a photo with the camera, or choose one from the camera roll.
// The live preview and shutter use expo-camera; "Choose from photos" opens the system photo picker.
import Ionicons from "@expo/vector-icons/Ionicons";
import type { CameraView as CameraViewType, PermissionResponse } from "expo-camera";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { ActivityIndicator, Animated, Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { RecipientHeader } from "@/components/RecipientHeader";
import { StampyLine } from "@/components/StampyLine";
import type { PhotoChoice } from "@/data/compose";
import { useCompose } from "@/state/ComposeContext";
import { getCamera } from "@/state/camera";
import { pickFromCameraRoll } from "@/state/pickPhoto";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

// If this build has no camera module (an older dev build), fall back to "Choose from photos" only.
// getCamera() never changes while the app runs, so picking the hook here keeps the rules of hooks.
const cameraLib = getCamera();
const CAMERA_AVAILABLE = cameraLib != null;
const CameraView = cameraLib?.CameraView;
const NO_CAMERA = { granted: false, canAskAgain: false, status: "denied", expires: "never" } as PermissionResponse;
const useCameraPermissions =
  cameraLib?.useCameraPermissions ??
  (() => [NO_CAMERA, async () => NO_CAMERA, async () => NO_CAMERA] as const);

export default function TakePhoto() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const fromEdit = from === "edit";
  const { draft, update } = useCompose();
  const [permission, requestPermission] = useCameraPermissions();
  const camera = useRef<CameraViewType>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [facing, setFacing] = useState<"back" | "front">("back");
  const [cameraError, setCameraError] = useState(!CAMERA_AVAILABLE);
  const [flash] = useState(() => new Animated.Value(0));

  const applyPhoto = (photo: PhotoChoice) => {
    update({ photo });
    // From Edit letter, go straight back there; otherwise on to Review.
    if (fromEdit) router.back();
    else router.push("/compose/photo-review");
  };

  const snap = async () => {
    if (!camera.current || !ready || busy) return;
    setBusy(true);
    flash.setValue(1);
    Animated.timing(flash, { toValue: 0, duration: 380, useNativeDriver: true }).start();
    try {
      const pic = await camera.current.takePictureAsync({ quality: 0.8 });
      if (pic?.uri) applyPhoto({ uri: pic.uri, width: pic.width, height: pic.height });
    } catch {
      setCameraError(true);
    } finally {
      setBusy(false);
    }
  };

  const choose = async () => {
    const photo = await pickFromCameraRoll();
    if (photo) applyPhoto(photo);
  };

  const granted = permission?.granted && !cameraError;

  return (
    <ComposeScaffold title="Photo letter" bottom={<StampyLine text="Snap something that’ll make them smile." />}>
      <RecipientHeader toId={draft.toId} openWhen={draft.openWhen} />

      <View style={styles.camera}>
        {granted && CameraView ? (
          <>
            <CameraView
              ref={camera}
              style={StyleSheet.absoluteFill}
              facing={facing}
              onCameraReady={() => setReady(true)}
              onMountError={() => setCameraError(true)}
              accessibilityLabel="Camera preview"
            />
            <Pressable
              onPress={() => setFacing((f) => (f === "back" ? "front" : "back"))}
              style={styles.flip}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Switch camera"
            >
              <Ionicons name="camera-reverse-outline" size={22} color={colors.bgCanvas} />
            </Pressable>
          </>
        ) : (
          <View style={styles.placeholder}>
            <Ionicons name="camera-outline" size={32} color={colors.bgCanvas} />
            {!permission ? (
              <ActivityIndicator color={colors.bgCanvas} />
            ) : cameraError ? (
              <Text style={styles.cameraText}>The camera isn’t available here.{"\n"}You can still choose a photo.</Text>
            ) : permission.canAskAgain ? (
              <>
                <Text style={styles.cameraText}>Open When needs your camera to take a photo.</Text>
                <Button label="Allow camera" variant="soft" onPress={requestPermission} style={styles.allow} />
              </>
            ) : (
              <>
                <Text style={styles.cameraText}>Camera access is off for Open When.</Text>
                <Button label="Open settings" variant="soft" onPress={() => Linking.openSettings()} style={styles.allow} />
              </>
            )}
          </View>
        )}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: "#ffffff", opacity: flash }]} />
      </View>

      <View style={{ alignItems: "center", marginTop: spacing.md }}>
        <Pressable
          onPress={snap}
          disabled={!granted || !ready || busy}
          accessibilityRole="button"
          accessibilityLabel="Take photo"
          accessibilityState={{ disabled: !granted || !ready || busy }}
          style={({ pressed }) => [
            styles.shutter,
            shadows.raised,
            (!granted || !ready) && { opacity: 0.5 },
            pressed && { transform: [{ scale: 0.96 }] },
          ]}
        >
          {busy ? <ActivityIndicator color={colors.textOnAction} /> : <Ionicons name="camera-outline" size={28} color={colors.textOnAction} />}
        </Pressable>
        <Text style={styles.shutterLabel}>Take photo</Text>
      </View>

      <Button label="Choose from photos" variant="text" onPress={choose} style={{ marginTop: spacing.sm }} />
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  // Fills the space between the header and the shutter, so the live preview is as big as the screen allows.
  camera: { flex: 1, minHeight: 320, borderRadius: radius.lg, backgroundColor: colors.bgInverse, overflow: "hidden" },
  placeholder: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.sm, paddingHorizontal: spacing.lg },
  cameraText: { ...type.body, color: colors.bgCanvas, textAlign: "center" },
  allow: { width: "auto", paddingHorizontal: spacing.lg, height: 40 },
  flip: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.overlayScrim,
    alignItems: "center",
    justifyContent: "center",
  },
  shutter: { width: 72, height: 72, borderRadius: radius.full, backgroundColor: colors.actionPrimary, alignItems: "center", justifyContent: "center" },
  shutterLabel: { ...type.caption, color: colors.textSecondary, marginTop: 6 },
});
