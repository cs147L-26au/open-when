// Complex task: Collections (Figma "Collections", "Collections – after sending", "– draft, empty").
// Paper bundles for every collection, with drafts in their own section above the ones you’ve sent.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { Toast } from "@/components/Toast";
import { Collection } from "@/data/collections";
import { getFriend } from "@/data/compose";
import { useCollections } from "@/state/CollectionsContext";
import { colors, radius, spacing, type } from "@/theme/tokens";

const collectionInk = colors.textPrimary;

export default function CollectionsScreen() {
  const { collections, notice } = useCollections();
  // Drafts sit apart from sent collections so it’s clear which ones your friend can’t see yet.
  const drafts = collections.filter((c) => !c.sentAt);
  const sent = collections.filter((c) => !!c.sentAt);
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
      overlay={<Toast message={notice} />}
      footer={<Button label="New collection" icon="add" onPress={() => router.push("/collections/new")} />}
    >
      {collections.length === 0 ? (
        <EmptyState
          pose="wave"
          title="No collections yet"
          message="A collection is a bundle of letters for one friend, each opening on its own day or mood."
        />
      ) : (
        <View style={{ gap: spacing.lg }}>
          {drafts.length > 0 && (
            <View>
              <Text style={styles.section} accessibilityRole="header">
                DRAFTS · {drafts.length}
              </Text>
              <Text style={styles.sectionNote}>Only you can see these until you send them.</Text>
              <View style={styles.list}>
                {drafts.map((c) => (
                  <CollectionCard key={c.id} collection={c} reduceMotion={reduceMotion} />
                ))}
              </View>
            </View>
          )}
          {sent.length > 0 && (
            <View>
              <Text style={styles.section} accessibilityRole="header">
                SENT · {sent.length}
              </Text>
              <View style={styles.list}>
                {sent.map((c) => (
                  <CollectionCard key={c.id} collection={c} reduceMotion={reduceMotion} />
                ))}
              </View>
            </View>
          )}
        </View>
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
  // The section heading already says Sent or Drafts, so a sent card shows how many have been opened instead.
  const opened = c.messages.filter((m) => m.openedAt).length;
  const progress = c.sentAt && count > 0 ? `${opened} of ${count} opened` : undefined;
  return (
    <Pressable
      onPress={() => router.push({ pathname: "/collections/[id]", params: { id: c.id } })}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      accessibilityLabel={`${c.name}, to ${friend?.name ?? "a friend"}. ${status}. ${letterCount}${progress ? `, ${progress}` : ""}`}
      style={styles.bundle}
    >
      <Animated.View style={[styles.paper, styles.backSheet, backMotion]} pointerEvents="none" accessible={false} />
      <Animated.View style={[styles.paper, styles.middleSheet, middleMotion]} pointerEvents="none" accessible={false} />
      <Animated.View style={[styles.paper, styles.body, !c.sentAt && styles.draft, frontMotion]}>
        <View style={styles.cardHeader}>
          <Text style={styles.friend} numberOfLines={1}>
            To {friend?.name ?? "a friend"}
          </Text>
          {progress && <Text style={styles.status}>{progress}</Text>}
        </View>
        <Text style={styles.name} numberOfLines={2}>
          {c.name}
        </Text>
        <View style={styles.cardFooter}>
          <View style={styles.letterCount}>
            <Ionicons name="mail-outline" size={14} color={collectionInk} accessible={false} />
            <Text style={styles.metadata}>{letterCount}</Text>
          </View>
          <Ionicons name="arrow-forward-outline" size={17} color={collectionInk} accessible={false} />
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { ...type.overline, color: colors.textAccent, marginBottom: spacing.sm },
  sectionNote: { ...type.caption, color: colors.textSecondary, marginTop: -spacing.xs, marginBottom: spacing.sm },
  list: { gap: spacing.md },
  bundle: { width: "100%", paddingBottom: 10 },
  paper: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  backSheet: { position: "absolute", top: 10, bottom: 0, left: 6, right: 6 },
  middleSheet: { position: "absolute", top: 5, bottom: 5, left: 3, right: 3 },
  draft: { borderColor: colors.borderAccent, borderStyle: "dashed" },
  body: { minHeight: 128, paddingHorizontal: 20, paddingVertical: 12 },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm, marginBottom: 6 },
  friend: { ...type.hand, fontSize: 25, lineHeight: 28, color: collectionInk, marginHorizontal: -4, flexShrink: 1 },
  status: { ...type.caption, color: collectionInk, flexShrink: 0 },
  name: { ...type.h1, fontSize: 25, lineHeight: 30, color: collectionInk },
  cardFooter: { marginTop: "auto", paddingTop: spacing.xs, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.xs },
  letterCount: { flexDirection: "row", alignItems: "center", gap: spacing.xxs },
  metadata: { ...type.caption, fontSize: 13, lineHeight: 18, color: collectionInk },
});
