// Complex task: Collections (Figma "Collections", "Collections – after sending", "– draft, empty").
// A grid of every collection you've started or sent. Drafts get a dashed chestnut border.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { Stampy } from "@/components/Stampy";
import { Toast } from "@/components/Toast";
import { cardStatus, Collection } from "@/data/collections";
import { getFriend } from "@/data/compose";
import { useCollections } from "@/state/CollectionsContext";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

export default function CollectionsScreen() {
  const { collections, notice } = useCollections();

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
              <CollectionCard key={c.id} collection={c} />
            ))}
          </View>
        </>
      )}
    </ComposeScaffold>
  );
}

function CollectionCard({ collection: c }: { collection: Collection }) {
  const friend = getFriend(c.toId);
  const cover = c.messages.find((m) => m.kind === "photo" && m.photo)?.photo;
  const status = cardStatus(c);
  return (
    <Pressable
      onPress={() => router.push({ pathname: "/collections/[id]", params: { id: c.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${c.name}, to ${friend?.name ?? "a friend"}. ${status}`}
      style={({ pressed }) => [styles.card, shadows.soft, !c.sentAt && styles.draft, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.cover}>
        {cover ? (
          <Image source={{ uri: cover.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityIgnoresInvertColors />
        ) : (
          <Ionicons name="image-outline" size={22} color={colors.iconDefault} />
        )}
      </View>
      <View style={styles.body}>
        <Text style={styles.friend} numberOfLines={1}>
          {friend?.name ?? "Someone"}
        </Text>
        <Text style={styles.name} numberOfLines={2}>
          {c.name}
        </Text>
        <Text style={styles.status} numberOfLines={1}>
          {status}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { ...type.overline, color: colors.textAccent, marginBottom: spacing.xs },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  card: {
    width: "47.9%",
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    overflow: "hidden",
  },
  draft: { borderColor: colors.borderAccent, borderStyle: "dashed" },
  cover: { height: 96, backgroundColor: colors.bgSunken, alignItems: "center", justifyContent: "center" },
  body: { padding: spacing.sm, gap: 2 },
  friend: { ...type.h3, fontSize: 16, color: colors.textPrimary },
  name: { ...type.body, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  status: { ...type.caption, color: colors.textAccent, marginTop: 2 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.xs, paddingHorizontal: spacing.md },
  emptyTitle: { ...type.h2, color: colors.textPrimary, marginTop: spacing.sm },
  emptyMsg: { ...type.body, color: colors.textSecondary, textAlign: "center" },
});
