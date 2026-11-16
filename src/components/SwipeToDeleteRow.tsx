import Ionicons from "@expo/vector-icons/Ionicons";
import { ReactNode, useRef } from "react";
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, type } from "@/theme/tokens";

const ACTION_WIDTH = 76;

type Props = {
  children: ReactNode;
  onDelete: () => void;
  accessibilityLabel: string;
};

// Swipe left to reveal a red Delete button (Figma "Letters – Received (swipe to delete)").
// Built on PanResponder so it runs in Expo Go with no extra native libraries.
export function SwipeToDeleteRow({ children, onDelete, accessibilityLabel }: Props) {
  const x = useRef(new Animated.Value(0)).current;
  const open = useRef(false);

  const snap = (toOpen: boolean) => {
    open.current = toOpen;
    Animated.spring(x, { toValue: toOpen ? -ACTION_WIDTH : 0, useNativeDriver: true, bounciness: 4 }).start();
  };

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_, g) => {
        const base = open.current ? -ACTION_WIDTH : 0;
        x.setValue(Math.min(0, Math.max(-ACTION_WIDTH * 1.4, base + g.dx)));
      },
      onPanResponderRelease: (_, g) => {
        const base = open.current ? -ACTION_WIDTH : 0;
        snap(base + g.dx < -ACTION_WIDTH / 2 || g.vx < -0.5);
      },
      onPanResponderTerminate: () => snap(open.current),
    }),
  ).current;

  return (
    <View
      style={styles.wrap}
      accessibilityActions={[{ name: "delete", label: "Delete letter" }]}
      onAccessibilityAction={(e) => e.nativeEvent.actionName === "delete" && onDelete()}
      accessibilityLabel={accessibilityLabel}
    >
      <View style={styles.actionArea}>
        <Pressable
          onPress={() => {
            snap(false);
            onDelete();
          }}
          style={styles.action}
          accessibilityRole="button"
          accessibilityLabel="Delete letter"
        >
          <Ionicons name="trash-outline" size={20} color={colors.textOnAction} />
          <Text style={styles.actionText}>Delete</Text>
        </Pressable>
      </View>
      <Animated.View style={{ transform: [{ translateX: x }], backgroundColor: colors.bgCanvas }} {...pan.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "relative", overflow: "hidden" },
  actionArea: { ...StyleSheet.absoluteFill, alignItems: "flex-end", justifyContent: "center" },
  action: {
    width: ACTION_WIDTH - 12,
    height: "80%",
    borderRadius: radius.md,
    backgroundColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  actionText: { ...type.caption, color: colors.textOnAction },
});
