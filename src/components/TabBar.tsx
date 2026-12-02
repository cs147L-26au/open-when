import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, radius, type } from "@/theme/tokens";

type IconName = keyof typeof Ionicons.glyphMap;
type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

const TABS: Record<string, { label: string; icon: IconName; iconActive: IconName }> = {
  collections: { label: "Collections", icon: "folder-open-outline", iconActive: "folder-open" },
  letters: { label: "Letters", icon: "mail-outline", iconActive: "mail" },
  friends: { label: "Friends", icon: "heart-outline", iconActive: "heart" },
  settings: { label: "Settings", icon: "settings-outline", iconActive: "settings" },
};

// Custom tab bar matching the Figma "Tab bar" component: active tab gets a soft chestnut pill.
export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]} accessibilityRole="tablist">
      {state.routes.map((route, index) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const focused = state.index === index;
        const onPress = () => {
          if (!focused) navigateToTab(route.key);
        };
        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            style={[styles.item, focused && styles.itemActive]}
          >
            <Ionicons
              name={focused ? tab.iconActive : tab.icon}
              size={22}
              color={focused ? colors.textAccent : colors.textSecondary}
            />
            <Text style={[styles.label, { color: focused ? colors.textAccent : colors.textSecondary }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: colors.bgSurface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderDefault,
    paddingTop: 8,
    paddingHorizontal: 12,
  },
  item: { flex: 1, alignItems: "center", paddingVertical: 6, borderRadius: radius.md, gap: 2 },
  itemActive: { backgroundColor: colors.accentChestnutSoft },
  label: { ...type.caption },
});
