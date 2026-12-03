// Complex task, last step: Collection sent! (Figma "Collection sent").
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
  const [pop] = useState(() => new Animated.Value(0));

  const backToCollections = () => router.dismissTo("/collections");

  useEffect(() => {
    // Stampy pops in on the mail truck, off to deliver the collection.
    Animated.timing(pop, { toValue: 1, duration: 600, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }).start();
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
      <View style={styles.content}>
        <Animated.View style={{ opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
          <PostalTruck />
        </Animated.View>
        <Text style={styles.title} accessibilityRole="header">
          Collection sent!
        </Text>
        <Text style={styles.name}>{collection.name}</Text>
        <Text style={styles.to}>To {friend.name}</Text>
        <Text style={styles.body}>Each letter stays sealed until its day or mood arrives.</Text>
      </View>
      <View style={styles.cta}>
        <Button label="Back to collections" onPress={backToCollections} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgCanvas },
  content: { flex: 1, alignItems: "center", paddingTop: spacing.xl, paddingHorizontal: spacing.lg },
  title: { ...type.h1, fontSize: 36, lineHeight: 44, color: colors.textPrimary, textAlign: "center", marginTop: spacing.lg },
  name: { ...type.h3, color: colors.textPrimary, textAlign: "center", marginTop: spacing.sm },
  to: { ...type.body, color: colors.textSecondary, textAlign: "center", marginTop: 2 },
  body: { ...type.body, color: colors.textSecondary, textAlign: "center", marginTop: spacing.lg, maxWidth: 300 },
  cta: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xs },
});
