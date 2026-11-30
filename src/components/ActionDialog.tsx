import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

export type DialogAction = {
  label: string;
  onPress: () => void;
  /** primary = chestnut fill, danger = red text, default = teal text. */
  tone?: "primary" | "danger" | "default";
};

type Props = {
  visible: boolean;
  overline: string;
  title: string;
  message: string;
  actions: DialogAction[];
  onDismiss: () => void;
};

// Dialog with stacked actions, for choices with more than two answers
// (Figma "Leave this letter?": Save draft / Discard / Keep editing).
// Two-button confirmations still use ConfirmDialog.
export function ActionDialog({ visible, overline, title, message, actions, onDismiss }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <Pressable style={styles.scrim} onPress={onDismiss} accessibilityLabel="Close dialog">
        <Pressable style={[styles.card, shadows.raised]} onPress={() => {}} accessibilityViewIsModal>
          <Text style={styles.overline}>{overline}</Text>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          <Text style={styles.message}>{message}</Text>
          <View style={{ gap: spacing.xxs }}>
            {actions.map((a) => (
              <Pressable
                key={a.label}
                onPress={a.onPress}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.btn,
                  a.tone === "primary" && { backgroundColor: colors.actionPrimary },
                  pressed && (a.tone === "primary" ? { opacity: 0.85 } : { backgroundColor: colors.bgSunken }),
                ]}
              >
                <Text
                  style={[
                    type.button,
                    {
                      color:
                        a.tone === "primary" ? colors.textOnAction : a.tone === "danger" ? colors.danger : colors.textLink,
                    },
                  ]}
                >
                  {a.label}
                </Text>
              </Pressable>
            ))}
          </View>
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
  message: { ...type.body, color: colors.textSecondary, marginBottom: spacing.md },
  btn: { height: 48, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
});
