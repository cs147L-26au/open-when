import { Modal, Pressable, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { DialogAction } from "@/components/ActionDialog";
import { colors, radius, spacing, type } from "@/theme/tokens";

type Props = {
  visible: boolean;
  /** Small line above the actions, e.g. "Your recording · 0:24". */
  caption?: string;
  /** First action is the soft-filled main choice; the rest are text buttons. */
  actions: DialogAction[];
  onDismiss: () => void;
};

// Bottom sheet of choices (Figma "Voice – review · edit recording").
export function ActionSheet({ visible, caption, actions, onDismiss }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <Pressable style={styles.scrim} onPress={onDismiss} accessibilityLabel="Close">
        <Pressable
          style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.xs }]}
          onPress={() => {}}
          accessibilityViewIsModal
        >
          {caption && <Text style={styles.caption}>{caption}</Text>}
          {actions.map((a, i) => (
            <Pressable
              key={a.label}
              onPress={a.onPress}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.btn,
                i === 0 && { backgroundColor: colors.actionSoft },
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text style={[type.button, { color: i === 0 ? colors.textPrimary : a.tone === "danger" ? colors.danger : colors.textLink }]}>
                {a.label}
              </Text>
            </Pressable>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: colors.overlayScrim, justifyContent: "flex-end" },
  sheet: {
    backgroundColor: colors.bgSurface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.xs,
  },
  caption: { ...type.labelSmall, fontFamily: type.caption.fontFamily, color: colors.textSecondary, textAlign: "center", marginBottom: spacing.xxs },
  btn: { height: 48, borderRadius: radius.lg, alignItems: "center", justifyContent: "center" },
});
