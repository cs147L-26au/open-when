// Add friend: search by username → found / no one found / already connected → send request.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { ComponentRef, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { EmptyState } from "@/components/EmptyState";
import { IconBadge } from "@/components/IconBadge";
import { TextField } from "@/components/TextField";
import type { Friend } from "@/data/compose";
import { normalizeUsername } from "@/data/friends";
import { useAccount } from "@/state/AccountContext";
import { useFriends } from "@/state/FriendsContext";
import { useLetters } from "@/state/LettersContext";
import { colors, radius, shadows, spacing, type } from "@/theme/tokens";

type Result = { kind: "found"; person: Friend } | { kind: "none"; query: string } | { kind: "self" } | null;

export default function AddFriend() {
  const { findByUsername, isFriend, incoming, outgoing, sendRequest, acceptRequest } = useFriends();
  const { account } = useAccount();
  const { showNotice } = useLetters();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<Result>(null);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  const search = () => {
    const q = normalizeUsername(query);
    if (!q) return;
    if (q === account.username) return setResult({ kind: "self" });
    const person = findByUsername(q);
    setResult(person ? { kind: "found", person } : { kind: "none", query: q });
  };

  const changeSearch = () => {
    setResult(null);
    setTimeout(() => input.current?.focus(), 50);
  };

  let footer;
  let body = null;
  if (result?.kind === "found") {
    const p = result.person;
    const friend = isFriend(p.id);
    const waiting = outgoing.some((o) => o.id === p.id);
    const askedYou = incoming.some((o) => o.id === p.id);
    const note = friend
      ? `You and ${p.name} are already friends.`
      : waiting
        ? `You already sent ${p.name} a request. It’s waiting for them to accept.`
        : askedYou
          ? `${p.name} already sent you a request.`
          : "They’ll need to accept before you can exchange letters.";
    body = (
      <>
        <Text style={styles.heading}>Found a match</Text>
        <View style={[styles.card, shadows.soft]}>
          <View style={styles.person}>
            <Avatar initials={p.initials} source={p.avatar} />
            <View>
              <Text style={styles.name}>{p.name}</Text>
              <Text style={styles.handle}>@{p.username}</Text>
            </View>
          </View>
          <Text style={styles.note}>{note}</Text>
        </View>
      </>
    );
    const primary = friend ? (
      <Button label="View profile" onPress={() => router.replace({ pathname: "/friends/[id]", params: { id: p.id } })} />
    ) : waiting ? (
      <Button label="View requests" onPress={() => router.replace({ pathname: "/friends/requests", params: { tab: "sent" } })} />
    ) : askedYou ? (
      <Button
        label="Accept request"
        onPress={() => {
          acceptRequest(p.id);
          showNotice(`You and ${p.name} are now friends`);
          router.back();
        }}
      />
    ) : (
      <Button
        label="Send request"
        onPress={() => {
          sendRequest(p.id);
          router.replace({ pathname: "/friends/request-sent", params: { id: p.id } });
        }}
      />
    );
    footer = (
      <>
        {primary}
        <Button label="Change search" variant="text" onPress={changeSearch} />
      </>
    );
  } else if (result?.kind === "none" || result?.kind === "self") {
    body = (
      <EmptyState
        pose={result.kind === "self" ? "happy" : "sleeping"}
        title={result.kind === "self" ? "That’s you!" : "No one found"}
        message={
          result.kind === "self"
            ? "Search for a friend’s username to add them."
            : `No account matches @${result.query}. Check the spelling and try again.`
        }
      />
    );
    footer = <Button label="Try again" onPress={changeSearch} />;
  } else {
    footer = <Button label="Search" onPress={search} disabled={!normalizeUsername(query)} />;
  }

  return (
    <ComposeScaffold title="Add friend" inTabs footer={footer}>
      {!result && <Text style={styles.intro}>Find someone you know by their username.</Text>}
      <TextField
        label="Username"
        search
        inputRef={input}
        value={query}
        onChangeText={(t) => {
          setQuery(t);
          if (result) setResult(null);
        }}
        placeholder="Enter a username"
        autoCapitalize="none"
        returnKeyType="search"
        onSubmitEditing={search}
        autoFocus
      />
      {!result && (
        <>
          <Text style={styles.help}>Ask your friend for the username on their profile.</Text>
          <Pressable
            onPress={() => router.push("/friends/contacts")}
            accessibilityRole="button"
            accessibilityLabel="Find friends from your contacts"
            style={({ pressed }) => [styles.contacts, pressed && { backgroundColor: colors.bgSunken }]}
          >
            <IconBadge icon="call-outline" />
            <View style={{ flex: 1 }}>
              <Text style={styles.contactsTitle}>Find from contacts</Text>
              <Text style={styles.handle}>See who you know is already on Open When</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </Pressable>
        </>
      )}
      <View style={{ marginTop: spacing.md }}>{body}</View>
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  intro: { ...type.body, color: colors.textSecondary, marginBottom: spacing.md },
  help: { ...type.caption, color: colors.textSecondary, marginTop: spacing.sm },
  contacts: {
    flexDirection: "row", alignItems: "center", gap: spacing.sm, marginTop: spacing.lg,
    backgroundColor: colors.bgSurface, borderWidth: 1, borderColor: colors.borderDefault,
    borderRadius: radius.lg, padding: spacing.md,
  },
  contactsTitle: { ...type.button, color: colors.textPrimary },
  heading: { ...type.h3, color: colors.textPrimary, marginBottom: spacing.xs },
  card: { backgroundColor: colors.bgSurface, borderWidth: 1, borderColor: colors.borderDefault, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  person: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  name: { ...type.h3, fontSize: 16, color: colors.textPrimary },
  handle: { ...type.caption, color: colors.textSecondary },
  note: { ...type.body, color: colors.textSecondary },
});
