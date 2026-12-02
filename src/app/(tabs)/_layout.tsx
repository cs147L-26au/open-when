import { Tabs } from "expo-router";

import { TabBar } from "@/components/TabBar";
import { colors } from "@/theme/tokens";

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bgCanvas } }}
    >
      <Tabs.Screen name="collections" />
      <Tabs.Screen name="letters" />
      <Tabs.Screen name="friends" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
