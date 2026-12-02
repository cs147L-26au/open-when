// Complex task: Collections (Figma "Collections", "Collections – after sending", "– draft, empty").
// A grid of every collection you've started or sent. Drafts get a dashed chestnut border.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { Stampy } from "@/components/Stampy";
import { Toast } from "@/components/Toast";
import { Collection } from "@/data/collections";
import { getFriend } from "@/data/compose";
import { useCollections } from "@/state/CollectionsContext";
import { colors, radius, spacing, type } from "@/theme/tokens";

const inkBlack = "#000000";

export default function CollectionsScreen() {
  const { collections, notice } = useCollections();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduceMotion(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return (
    <ComposeScaffold
      title="Collections"
      onBack={null}
      inTabs
      overlay={<Toast message={notice} bottom={88} />}
      footer={<Button label="New collection" icon="add" onPress={() => router.push("/collections/new")} />}
    >
      {collections.length === 0 ? (
        <View style={styles.empty}>
          <Stampy pose="wave" size={110} />
          <Text style={styles.emptyTitle}>No collections yet</Text>
          <Text style={styles.emptyMsg}>
            A collection is a bundle of letters for one friend, each opening on its own day or mood.
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.section} accessibilityRole="header">
            YOUR COLLECTIONS
          </Text>
          <View style={styles.grid}>
            {collections.map((c) => (
              <CollectionCard key={c.id} collection={c} reduceMotion={reduceMotion} />
            ))}
          </View>
        </>
      )}
    </ComposeScaffold>
  );
}

function CollectionCard({ collection: c, reduceMotion }: { collection: Collection; reduceMotion: boolean }) {
  const motion = useRef(new Animated.Value(0)).current;
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const active = hovered || pressed;

  useEffect(() => {
    if (reduceMotion) {
      motion.setValue(0);
      return;
    }
    const animation = Animated.spring(motion, {
      toValue: active ? 1 : 0,
      stiffness: 210,
      damping: 22,
      mass: 0.8,
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start();
    return () => animation.stop();
  }, [active, motion, reduceMotion]);

  const backMotion = {
    transform: [
      { translateX: motion.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) },
      { translateY: motion.interpolate({ inputRange: [0, 1], outputRange: [0, 3] }) },
      { rotate: motion.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "-3deg"] }) },
    ],
  };
  const middleMotion = {
    transform: [
      { translateX: motion.interpolate({ inputRange: [0, 1], outputRange: [0, 4] }) },
      { translateY: motion.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }) },
      { rotate: motion.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "2deg"] }) },
    ],
  };
  const frontMotion = {
    transform: [{ translateY: motion.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }],
  };
  const friend = getFriend(c.toId);
  const status = c.sentAt ? "Sent" : "Draft";
  const count = c.messages.length;
  const letterCount = `${count} ${count === 1 ? "letter" : "letters"}`;
  return (
    <Pressable
      onPress={() => router.push({ pathname: "/collections/[id]", params: { id: c.id } })}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      accessibilityLabel={`${c.name}, to ${friend?.name ?? "a friend"}. ${status}. ${letterCount}`}
      style={styles.bundle}
    >
      <Animated.View style={[styles.paper, styles.backSheet, backMotion]} pointerEvents="none" accessible={false} />
      <Animated.View style={[styles.paper, styles.middleSheet, middleMotion]} pointerEvents="none" accessible={false} />
      <Animated.View style={[styles.paper, styles.body, !c.sentAt && styles.draft, frontMotion]}>
        <Text style={styles.friend} numberOfLines={1}>
          To {friend?.name ?? "a friend"}
        </Text>
        <Text style={styles.name}>
          {c.name}
        </Text>
        <View style={styles.cardFooter}>
          <View style={styles.letterCount}>
            <Ionicons name="mail-outline" size={14} color={inkBlack} accessible={false} />
            <Text style={styles.metadata}>{letterCount}</Text>
          </View>
          <Text style={styles.metadata}>{status}</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { ...type.overline, color: colors.textAccent, marginBottom: spacing.sm },
  grid: { flexDirection: "row", flexWrap: "wrap", columnGap: spacing.sm, rowGap: spacing.lg },
  bundle: { width: "47.9%", paddingBottom: 10 },
  paper: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  backSheet: { position: "absolute", top: 10, bottom: 0, left: 6, right: 6 },
  middleSheet: { position: "absolute", top: 5, bottom: 5, left: 3, right: 3 },
  draft: { borderColor: colors.borderAccent, borderStyle: "dashed" },
  body: { flex: 1, minHeight: 180, paddingHorizontal: 14, paddingTop: spacing.md, paddingBottom: 14 },
  friend: { ...type.hand, fontSize: 23, lineHeight: 28, color: inkBlack, marginHorizontal: -4, marginBottom: spacing.xs },
  name: { ...type.h1, fontSize: 26, lineHeight: 32, color: inkBlack },
  cardFooter: { marginTop: "auto", paddingTop: spacing.lg, flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", columnGap: spacing.xs, rowGap: spacing.xxs },
  letterCount: { flexDirection: "row", alignItems: "center", gap: spacing.xxs },
  metadata: { ...type.caption, fontSize: 11, color: inkBlack },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.xs, paddingHorizontal: spacing.md },
  emptyTitle: { ...type.h2, color: colors.textPrimary, marginTop: spacing.sm },
  emptyMsg: { ...type.body, color: colors.textSecondary, textAlign: "center" },
});
