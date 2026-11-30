// Friend profile – send a letter, start a collection, or remove the friend.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { getFriend } from "@/data/compose";
import { useCompose } from "@/state/ComposeContext";
import { useFriends } from "@/state/FriendsContext";
import { useLetters } from "@/state/LettersContext";
import { colors, spacing, type } from "@/theme/tokens";

export default function FriendProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const person = getFriend(id);
  const { isFriend, removeFriend } = useFriends();
  const { startNew } = useCompose();
  const { showNotice } = useLetters();
  const [confirmRemove, setConfirmRemove] = useState(false);
  // Render nothing while the screen animates away after removing.
  if (!person || !isFriend(person.id)) return null;

  return (
    <ComposeScaffold
      title={person.name}
      inTabs
      footer={
        <>
          <Button
            label="Send a letter"
            icon="mail-outline"
            onPress={() => {
              startNew({ toId: person.id });
              router.push("/compose");
            }}
          />
          <Button
            label="Create a collection"
            variant="secondary"
            onPress={() => router.push({ pathname: "/collections/new", params: { to: person.id } })}
          />
          <Button label="Remove friend" variant="danger" onPress={() => setConfirmRemove(true)} />
        </>
      }
    >
      <View style={styles.top}>
        <Avatar initials={person.initials} size={64} />
        <Text style={styles.name} accessibilityRole="header">
          {person.name}
        </Text>
        <Text style={styles.handle}>@{person.username}</Text>
        <Text style={styles.friends}>You’re friends</Text>
      </View>
      <Text style={styles.blurb}>Save a collection of letters for different moments in {person.name}’s life.</Text>

      <ConfirmDialog
        visible={confirmRemove}
        overline="MANAGE FRIENDSHIP"
        title={`Remove ${person.name}?`}
        message="You won’t be able to send new letters to each other. Your existing letters will stay."
        cancelLabel="Keep friend"
        confirmLabel="Remove"
        destructive
        onCancel={() => setConfirmRemove(false)}
        onConfirm={() => {
          setConfirmRemove(false);
          removeFriend(person.id);
          showNotice(`${person.name} removed from friends`);
          router.back();
        }}
      />
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: "center", gap: 4, marginTop: spacing.sm },
  name: { ...type.h2, color: colors.textPrimary, marginTop: spacing.xs },
  handle: { ...type.caption, color: colors.textSecondary },
  friends: { ...type.caption, color: colors.textAccent, marginTop: spacing.xs },
  blurb: { ...type.body, color: colors.textSecondary, marginTop: spacing.lg },
});
