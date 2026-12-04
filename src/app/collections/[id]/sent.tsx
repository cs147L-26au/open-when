// Complex task, last step: Collection sent! (Figma "Collection sent").
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Animated, BackHandler, Easing, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBar } from "@/components/AppBar";
import { Button } from "@/components/Button";
import { PostalTruck } from "@/components/PostalTruck";
import { getFriend } from "@/data/compose";
import { useCollections } from "@/state/CollectionsContext";
import { colors, spacing, type } from "@/theme/tokens";

export default function CollectionSent() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getCollection } = useCollections();
  const collection = getCollection(id);
  const [driveIn] = useState(() => new Animated.Value(0));

  const backToCollections = () => router.dismissTo("/collections");

  useEffect(() => {
    // Same as Sealed and sent: the truck pulls in from the left and settles.
    Animated.timing(driveIn, { toValue: 1, duration: 700, easing: Easing.out(Easing.back(1.2)), useNativeDriver: true }).start();
    // Nothing to go back to: the collection is already sent. Android back goes to Collections instead.
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      backToCollections();
      return true;
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const friend = getFriend(collection?.toId);
  if (!collection || !friend) return null;

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <AppBar title="Sent" divider />
      {/* Same layout as Sealed and sent, so both confirmations read the same way. */}
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text style={styles.title} accessibilityRole="header">
            Collection sent!
          </Text>
          <Text style={styles.name}>{collection.name}</Text>
          <Text style={styles.to}>To {friend.name}</Text>
        </View>

        <Animated.View
          style={[
            styles.illustration,
            {
              opacity: driveIn,
              transform: [{ translateX: driveIn.interpolate({ inputRange: [0, 1], outputRange: [-80, 0] }) }],
            },
          ]}
        >
          <PostalTruck />
        </Animated.View>

        <View style={styles.unlock}>
          <Ionicons name="lock-closed-outline" size={20} color={colors.textLink} />
          <Text style={styles.unlockText}>Each letter stays sealed until its day or mood arrives.</Text>
        </View>
      </View>
      <View style={styles.cta}>
        <Button label="Back to collections" onPress={backToCollections} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgCanvas },
  // Matches Sealed and sent: content 64pt under the app bar, sections 32pt apart.
  content: { flex: 1, alignItems: "center", paddingTop: 64, paddingHorizontal: spacing.xs, gap: spacing.xl },
  heading: { alignItems: "center", gap: spacing.xs, paddingHorizontal: spacing.md },
  title: { ...type.h1, fontSize: 36, lineHeight: 44, color: colors.textPrimary, textAlign: "center" },
  name: { ...type.h3, color: colors.textPrimary, textAlign: "center" },
  to: { ...type.body, color: colors.textSecondary, textAlign: "center", marginTop: -spacing.xxs },
  illustration: { height: 300, width: 359, alignItems: "center", justifyContent: "center" },
  unlock: { flexDirection: "row", alignItems: "center", gap: spacing.xs, width: 327 },
  unlockText: { ...type.body, color: colors.textLink, flexShrink: 1 },
  cta: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xs },
});
