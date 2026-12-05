// Add friend › Find from contacts. "Wizard of Oz": an in-app permission prompt, then CONTACTS
// (data/friends.ts) split into people already on Open When and people you can invite.
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { IconBadge } from "@/components/IconBadge";
import { Toast } from "@/components/Toast";
import { CONTACTS } from "@/data/friends";
import { useFriends } from "@/state/FriendsContext";
import { useLetters } from "@/state/LettersContext";
import { colors, spacing, type } from "@/theme/tokens";

export default function FindFromContacts() {
  const { contactsSynced, syncContacts, isFriend, incoming, outgoing, sendRequest, acceptRequest, findByUsername } = useFriends();
  const { notice, showNotice } = useLetters();
  const [invited, setInvited] = useState<string[]>([]);

  if (!contactsSynced) {
    return (
      <ComposeScaffold
        title="Find from contacts"
        inTabs
        footer={
          <>
            <Button label="Allow access" onPress={syncContacts} />
            <Button label="Not now" variant="text" onPress={() => router.back()} />
          </>
        }
      >
        <View style={styles.ask}>
          <IconBadge icon="people-outline" size={64} round />
          <Text style={styles.askTitle} accessibilityRole="header">
            Find friends you already know
          </Text>
          <Text style={styles.askMsg}>
            Open When checks which of your contacts already have an account. Your contacts stay on your phone, and no one is
            added until you send a request.
          </Text>
        </View>
      </ComposeScaffold>
    );
  }

  // Contacts' `id` is their Open When username; match it to real accounts.
  const onApp = CONTACTS.filter((c) => c.id && findByUsername(c.id));
  const toInvite = CONTACTS.filter((c) => !c.id || !findByUsername(c.id));

  return (
    <ComposeScaffold
      title="Find from contacts"
      inTabs
      overlay={<Toast message={notice} />}
      footer={<Button label="Done" onPress={() => router.back()} />}
    >
      <Text style={styles.section} accessibilityRole="header">
        ON OPEN WHEN · {onApp.length}
      </Text>
      {onApp.map((c) => {
        const p = findByUsername(c.id!)!;
        let action;
        if (isFriend(p.id)) action = <Text style={styles.status}>Friends</Text>;
        else if (outgoing.some((o) => o.id === p.id)) action = <Text style={styles.status}>Requested</Text>;
        else if (incoming.some((o) => o.id === p.id))
          action = (
            <Button
              label="Accept"
              variant="secondary"
              style={styles.action}
              onPress={() => {
                acceptRequest(p.id);
                showNotice(`You and ${p.name} are now friends`);
              }}
            />
          );
        else
          action = (
            <Button
              label="Add"
              style={styles.action}
              onPress={() => {
                sendRequest(p.id);
                showNotice(`Request sent to ${p.name}`);
              }}
            />
          );
        return (
          <View key={p.id} style={styles.row}>
            <Avatar initials={p.initials} source={p.avatar} size={48} />
            <View style={styles.rowText}>
              <Text style={styles.name} numberOfLines={1}>
                {c.name}
              </Text>
              <Text style={styles.handle}>@{p.username}</Text>
            </View>
            {action}
          </View>
        );
      })}

      <Text style={[styles.section, { marginTop: spacing.lg }]} accessibilityRole="header">
        INVITE TO OPEN WHEN
      </Text>
      {toInvite.map((c) => {
        const done = invited.includes(c.name);
        const initials = c.name.slice(0, 2).toUpperCase();
        return (
          <View key={c.name} style={styles.row}>
            <Avatar initials={initials} size={48} />
            <View style={styles.rowText}>
              <Text style={styles.name} numberOfLines={1}>
                {c.name}
              </Text>
              <Text style={styles.handle}>Not on Open When yet</Text>
            </View>
            {done ? (
              <Text style={styles.status}>Invited</Text>
            ) : (
              <Button
                label="Invite"
                variant="outline"
                style={styles.action}
                onPress={() => {
                  setInvited((list) => [...list, c.name]);
                  showNotice(`Invite sent to ${c.name}`);
                }}
              />
            )}
          </View>
        );
      })}
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  ask: { alignItems: "center", paddingTop: spacing.xl, gap: spacing.sm },
  askTitle: { ...type.h2, color: colors.textPrimary, textAlign: "center", marginTop: spacing.xs },
  askMsg: { ...type.body, color: colors.textSecondary, textAlign: "center", maxWidth: 300 },
  section: { ...type.overline, color: colors.textAccent, marginBottom: spacing.xs },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderDefault,
  },
  rowText: { flex: 1, minWidth: 0 },
  name: { ...type.h3, fontSize: 16, color: colors.textPrimary },
  handle: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
  status: { ...type.labelSmall, color: colors.textSecondary, paddingHorizontal: spacing.sm },
  action: { height: 36, paddingHorizontal: spacing.md, alignSelf: "center" },
});
