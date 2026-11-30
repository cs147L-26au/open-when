import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** Shows the small "HEADS UP" overline used for destructive actions in Figma. */
  overline?: string;
  onConfirm: () => void;
  /** Red confirm button, for removing a friend or signing out. */
  destructive?: boolean;
  onCancel: () => void;
};

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = "Cancel",
  overline = "HEADS UP",
  onConfirm,
  destructive,
  onCancel,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.scrim} onPress={onCancel} accessibilityLabel="Close dialog">
        {/* Inner Pressable swallows taps so tapping the card doesn't close it. */}
        <Pressable style={[styles.card, shadows.raised]} onPress={() => {}} accessibilityViewIsModal>
          <Text style={styles.overline}>{overline}</Text>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.row}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              style={({ pressed }) => [styles.btn, pressed && { backgroundColor: colors.bgSunken }]}
            >
              <Text style={[type.button, { color: colors.textPrimary }]}>{cancelLabel}</Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              accessibilityRole="button"
              style={({ pressed }) => [styles.btn, styles.confirm, destructive && { backgroundColor: colors.danger }, pressed && { opacity: 0.85 }]}
            >
              <Text style={[type.button, { color: colors.textOnAction }]}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: colors.overlayScrim,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  card: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  overline: { ...type.overline, color: colors.textAccent, marginBottom: spacing.xs },
  title: { ...type.h2, color: colors.textPrimary, marginBottom: spacing.xs },
  message: { ...type.body, color: colors.textSecondary, marginBottom: spacing.lg },
  row: { flexDirection: "row", gap: spacing.sm },
  btn: { flex: 1, height: 44, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  confirm: { backgroundColor: colors.actionPrimary },
});
