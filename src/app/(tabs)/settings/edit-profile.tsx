// Edit profile – change display name and username (with the "username unavailable" case).
import { router } from "expo-router";
import { ComponentRef, useRef, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { TextField } from "@/components/TextField";
import { PEOPLE } from "@/data/compose";
import { normalizeUsername, USERNAME_PATTERN } from "@/data/friends";
import { useAccount } from "@/state/AccountContext";
import { useLetters } from "@/state/LettersContext";
import { colors, spacing, type } from "@/theme/tokens";

export default function EditProfile() {
  const { account, updateAccount } = useAccount();
  const { showNotice } = useLetters();
  const [name, setName] = useState(account.displayName);
  const [username, setUsername] = useState(account.username);
  const [taken, setTaken] = useState(false);
  const usernameInput = useRef<ComponentRef<typeof TextInput>>(null);

  const clean = normalizeUsername(username);
  const invalid = clean.length > 0 && !USERNAME_PATTERN.test(clean);
  const changed = name.trim() !== account.displayName || clean !== account.username;
  const canSave = changed && name.trim().length > 0 && clean.length > 0 && !invalid;

  const save = () => {
    if (clean !== account.username && PEOPLE.some((p) => p.username === clean)) {
      setTaken(true);
      return;
    }
    updateAccount({ displayName: name.trim(), username: clean });
    showNotice("Profile updated");
    router.back();
  };

  const tryAnother = () => {
    setTaken(false);
    usernameInput.current?.focus();
  };

  return (
    <ComposeScaffold
      title="Edit profile"
      inTabs
      footer={
        <>
          {taken ? (
            <Button label="Try another username" onPress={tryAnother} />
          ) : (
            <Button label="Save changes" onPress={save} disabled={!canSave} />
          )}
          <Button label="Cancel" variant="text" onPress={() => router.back()} />
        </>
      }
    >
      <View style={{ gap: spacing.md }}>
        <TextField label="Display name" value={name} onChangeText={setName} autoCapitalize="words" />
        <View>
          <TextField
            label="Username"
            prefix="@"
            inputRef={usernameInput}
            value={username}
            onChangeText={(t) => {
              setUsername(t);
              setTaken(false);
            }}
            autoCapitalize="none"
            error={taken ? "That username is already taken." : invalid ? "Use only letters, numbers, and periods." : undefined}
          />
          <Text style={styles.help}>
            {taken
              ? "Try adding your last name or a number."
              : "Use a unique username so friends can find you. Letters, numbers, and periods are allowed."}
          </Text>
        </View>
      </View>
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  help: { ...type.caption, color: colors.textSecondary, marginTop: spacing.xs },
});
