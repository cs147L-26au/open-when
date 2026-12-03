import { Modal, Pressable, StyleSheet, Text } from "react-native";

import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

type Props = {
  visible: boolean;
  overline?: string;
  title: string;
  message: string;
  buttonLabel?: string;
  onClose: () => void;
};

// One-button info card in the app’s own style. Used instead of Alert.alert, which shows
// the system popup on phones but does nothing on web (so the preview’s "?" didn’t work).
export function InfoDialog({ visible, overline, title, message, buttonLabel = "Got it", onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={[styles.card, shadows.raised]} onPress={() => {}} accessibilityViewIsModal>
          {overline && <Text style={styles.overline}>{overline}</Text>}
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          <Text style={styles.message}>{message}</Text>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [styles.btn, pressed && { opacity: 0.85 }]}
          >
            <Text style={[type.button, { color: colors.textOnAction }]}>{buttonLabel}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: colors.overlayScrim, justifyContent: "center", paddingHorizontal: spacing.lg },
  card: { backgroundColor: colors.bgSurface, borderRadius: radius.xl, padding: spacing.lg },
  overline: { ...type.overline, color: colors.textAccent, marginBottom: spacing.xs },
  title: { ...type.h2, color: colors.textPrimary, marginBottom: spacing.xs },
  message: { ...type.body, color: colors.textSecondary, marginBottom: spacing.lg },
  btn: { height: 48, borderRadius: radius.md, backgroundColor: colors.actionPrimary, alignItems: "center", justifyContent: "center" },
});
