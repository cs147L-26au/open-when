// Friend requests – Received / Sent.
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { IconBadge } from "@/components/IconBadge";
import { Toast } from "@/components/Toast";
import type { Friend } from "@/data/compose";
import { useFriends } from "@/state/FriendsContext";
import { useLetters } from "@/state/LettersContext";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

type Tab = "Received" | "Sent";

export default function FriendRequests() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>(params.tab === "sent" ? "Sent" : "Received");
  const { incoming, outgoing, acceptRequest, declineRequest, cancelRequest } = useFriends();
  const { notice, showNotice } = useLetters();

  const list = tab === "Received" ? incoming : outgoing;

  return (
    <ComposeScaffold title="Friend requests" inTabs overlay={<Toast message={notice} />}>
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
            note={tab === "Sent" ? `Waiting for ${p.name} to accept.` : undefined}
            onAccept={tab === "Received" ? () => {
              acceptRequest(p.id);
              showNotice(`You and ${p.name} are now friends`);
            } : undefined}
            onDecline={tab === "Received" ? () => {
              declineRequest(p.id);
              showNotice(`Request from ${p.name} declined`);
            } : undefined}
            onCancel={tab === "Sent" ? () => {
              cancelRequest(p.id);
              showNotice(`Request to ${p.name} canceled`);
            } : undefined}
          />
        ))
      )}
    </ComposeScaffold>
  );
}

function RequestCard({
  person,
  note,
  onAccept,
  onDecline,
  onCancel,
}: {
  person: Friend;
  note?: string;
  onAccept?: () => void;
  onDecline?: () => void;
  onCancel?: () => void;
}) {
  return (
    <View style={[styles.card, shadows.soft]}>
      <View style={styles.cardHeader}>
        <View style={styles.person}>
          <Avatar initials={person.initials} source={person.avatar} />
          <View style={styles.identity}>
            <Text style={styles.name} numberOfLines={1}>{person.name}</Text>
            <Text style={styles.handle} numberOfLines={1}>@{person.username}</Text>
          </View>
        </View>
        {onAccept && onDecline && (
          <View style={styles.actions}>
            <RequestAction action="decline" name={person.name} onPress={onDecline} />
            <RequestAction action="accept" name={person.name} onPress={onAccept} />
          </View>
        )}
      </View>
      {note && <Text style={styles.note}>{note}</Text>}
      {onCancel && (
        <Button
          label="Cancel request"
          variant="text"
          style={{ height: 40, alignSelf: "flex-start", paddingHorizontal: 0 }}
          onPress={onCancel}
        />
      )}
    </View>
  );
}

function RequestAction({ action, name, onPress }: { action: "accept" | "decline"; name: string; onPress: () => void }) {
  const accept = action === "accept";
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${accept ? "Accept" : "Decline"} friend request from ${name}`}
      style={({ pressed }) => [
        styles.requestAction,
        accept && styles.acceptAction,
        pressed && { backgroundColor: accept ? colors.actionSoft : colors.bgSunken },
      ]}
    >
      <Ionicons
        name={accept ? "checkmark" : "close"}
        size={24}
        color={accept ? colors.textLink : colors.textSecondary}
        accessible={false}
      />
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
  cardHeader: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  person: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  identity: { flex: 1, minWidth: 0 },
  actions: { flexDirection: "row", gap: spacing.xs },
  requestAction: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    alignItems: "center",
    justifyContent: "center",
  },
  acceptAction: { borderColor: colors.textLink },
  name: { ...type.h3, fontSize: 16, color: colors.textPrimary },
  handle: { ...type.caption, color: colors.textSecondary },
  note: { ...type.body, color: colors.textSecondary },
  empty: { alignItems: "center", paddingTop: spacing.xl, gap: spacing.xs },
  emptyTitle: { ...type.h2, color: colors.textPrimary, marginTop: spacing.xs },
  emptyMsg: { ...type.body, color: colors.textSecondary, textAlign: "center", maxWidth: 280 },
});
