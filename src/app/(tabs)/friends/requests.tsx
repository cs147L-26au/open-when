// Friend requests – Received / Sent.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { IconBadge } from "@/components/IconBadge";
import type { Friend } from "@/data/compose";
import { useFriends } from "@/state/FriendsContext";
import { useLetters } from "@/state/LettersContext";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

type Tab = "Received" | "Sent";

export default function FriendRequests() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>(params.tab === "sent" ? "Sent" : "Received");
  const { incoming, outgoing, acceptRequest, declineRequest, cancelRequest } = useFriends();
  const { showNotice } = useLetters();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Accept / Decline act on the request you tapped, or the first one.
  const selected = incoming.find((r) => r.id === selectedId) ?? incoming[0];

  const footer =
    tab === "Received" && selected ? (
      <>
        <Button
          label="Accept"
          onPress={() => {
            acceptRequest(selected.id);
            showNotice(`You and ${selected.name} are now friends`);
            router.back();
          }}
        />
        <Button
          label="Decline"
          variant="secondary"
          onPress={() => {
            declineRequest(selected.id);
            showNotice(`Request from ${selected.name} declined`);
            setSelectedId(null);
          }}
        />
      </>
    ) : undefined;

  const list = tab === "Received" ? incoming : outgoing;

  return (
    <ComposeScaffold title="Friend requests" inTabs footer={footer}>
      <View style={styles.segment} accessibilityRole="tablist">
        {(["Received", "Sent"] as const).map((t) => (
          <Pressable
            key={t}
            onPress={() => setTab(t)}
            style={[styles.segmentItem, tab === t && styles.segmentActive]}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === t }}
          >
            <Text style={[type.button, { color: colors.textLink }]}>{t}</Text>
          </Pressable>
        ))}
      </View>

      {list.length === 0 ? (
        <View style={styles.empty}>
          <IconBadge icon="heart-outline" size={48} round />
          <Text style={styles.emptyTitle}>{tab === "Received" ? "No new requests" : "No pending requests"}</Text>
          <Text style={styles.emptyMsg}>
            {tab === "Received"
              ? "When someone wants to exchange letters, they’ll show up here."
              : "Requests you send will appear here until they’re accepted."}
          </Text>
        </View>
      ) : (
        list.map((p) => (
          <RequestCard
            key={p.id}
            person={p}
            note={tab === "Received" ? "Wants to exchange letters with you." : `Waiting for ${p.name} to accept.`}
            selected={tab === "Received" && incoming.length > 1 && selected?.id === p.id}
            onPress={tab === "Received" ? () => setSelectedId(p.id) : undefined}
            action={
              tab === "Sent" ? (
                <Button
                  label="Cancel request"
                  variant="text"
                  style={{ height: 40, alignSelf: "flex-start", paddingHorizontal: 0 }}
                  onPress={() => {
                    cancelRequest(p.id);
                    showNotice(`Request to ${p.name} canceled`);
                  }}
                />
              ) : undefined
            }
          />
        ))
      )}
    </ComposeScaffold>
  );
}

function RequestCard({
  person,
  note,
  selected,
  onPress,
  action,
}: {
  person: Friend;
  note: string;
  selected?: boolean;
  onPress?: () => void;
  action?: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityState={{ selected }}
      style={[styles.card, shadows.soft, selected && { borderColor: colors.borderAccent }]}
    >
      <View style={styles.person}>
        <Avatar initials={person.initials} />
        <View>
          <Text style={styles.name}>{person.name}</Text>
          <Text style={styles.handle}>@{person.username}</Text>
        </View>
      </View>
      <Text style={styles.note}>{note}</Text>
      {action}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  segment: { flexDirection: "row", gap: 9, marginBottom: spacing.md },
  segmentItem: { flex: 1, height: 44, borderRadius: radius.lg, alignItems: "center", justifyContent: "center" },
  segmentActive: { backgroundColor: colors.actionSoft },
  card: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  person: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  name: { ...type.h3, fontSize: 16, color: colors.textPrimary },
  handle: { ...type.caption, color: colors.textSecondary },
  note: { ...type.body, color: colors.textSecondary },
  empty: { alignItems: "center", paddingTop: spacing.xl, gap: spacing.xs },
  emptyTitle: { ...type.h2, color: colors.textPrimary, marginTop: spacing.xs },
  emptyMsg: { ...type.body, color: colors.textSecondary, textAlign: "center", maxWidth: 280 },
});
