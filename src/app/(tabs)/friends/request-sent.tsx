// Add friend – request sent.
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { getFriend } from "@/data/compose";
import { useFriends } from "@/state/FriendsContext";
import { useLetters } from "@/state/LettersContext";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

export default function RequestSent() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const person = getFriend(id);
  const { cancelRequest } = useFriends();
  const { showNotice } = useLetters();
  if (!person) return null;

  return (
    <ComposeScaffold
      title="Request sent"
      inTabs
      footer={
        <>
          <Button label="Done" onPress={() => router.dismissTo("/friends")} />
          <Button
            label="Cancel request"
            variant="secondary"
            onPress={() => {
              cancelRequest(person.id);
              showNotice(`Request to ${person.name} canceled`);
              router.dismissTo("/friends");
            }}
          />
        </>
      }
    >
      <Text style={styles.title} accessibilityRole="header">
        Your request is on its way
      </Text>
      <View style={[styles.card, shadows.soft]}>
        <View style={styles.person}>
          <Avatar initials={person.initials} source={person.avatar} />
          <View>
            <Text style={styles.name}>{person.name}</Text>
            <Text style={styles.handle}>@{person.username}</Text>
          </View>
        </View>
        <Text style={styles.note}>Your request is waiting for {person.name} to accept.</Text>
      </View>
      <Text style={styles.after}>You can send {person.name} a letter once they accept.</Text>
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  title: { ...type.h2, color: colors.textPrimary, marginBottom: spacing.md },
  card: { backgroundColor: colors.bgSurface, borderWidth: 1, borderColor: colors.borderDefault, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  person: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  name: { ...type.h3, fontSize: 16, color: colors.textPrimary },
  handle: { ...type.caption, color: colors.textSecondary },
  note: { ...type.body, color: colors.textSecondary },
  after: { ...type.body, color: colors.textSecondary, marginTop: spacing.md },
});
