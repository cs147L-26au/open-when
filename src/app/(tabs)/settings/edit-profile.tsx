// Edit profile – choose a photo and change display name and username.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { ComponentRef, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { TextField } from "@/components/TextField";
import { initialsFor } from "@/data/account";
import { PEOPLE } from "@/data/compose";
import { normalizeUsername, USERNAME_PATTERN } from "@/data/friends";
import { useAccount } from "@/state/AccountContext";
import { useLetters } from "@/state/LettersContext";
import { pickFromCameraRoll } from "@/state/pickPhoto";
import { colors, spacing, type } from "@/theme/tokens";

export default function EditProfile() {
  const { account, updateAccount } = useAccount();
  const { showNotice } = useLetters();
  const [name, setName] = useState(account.displayName);
  const [username, setUsername] = useState(account.username);
  const [photoUri, setPhotoUri] = useState(account.photoUri);
  const [choosingPhoto, setChoosingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [taken, setTaken] = useState(false);
  const usernameInput = useRef<ComponentRef<typeof TextInput>>(null);

  const clean = normalizeUsername(username);
  const invalid = clean.length > 0 && !USERNAME_PATTERN.test(clean);
  const changed = name.trim() !== account.displayName || clean !== account.username || photoUri !== account.photoUri;
  const canSave = changed && name.trim().length > 0 && clean.length > 0 && !invalid && !choosingPhoto;

  const changePhoto = async () => {
    if (choosingPhoto) return;
    setPhotoError(null);
    setChoosingPhoto(true);
    try {
      const photo = await pickFromCameraRoll({ square: true });
      if (photo) setPhotoUri(photo.uri);
    } catch {
      setPhotoError("Couldn’t open that photo. Please try again.");
    } finally {
      setChoosingPhoto(false);
    }
  };

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const save = async () => {
    if (clean !== account.username && PEOPLE.some((p) => p.username === clean)) {
      setTaken(true);
      return;
    }
    setSaving(true);
    setSaveError(null);
    const error = await updateAccount({ ...account, displayName: name.trim(), username: clean, photoUri });
    setSaving(false);
    if (error) {
      if (/taken/.test(error)) setTaken(true);
      else setSaveError(error);
      return;
    }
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
            <Button label={saving ? "Saving…" : "Save changes"} onPress={save} disabled={!canSave || saving} />
          )}
          <Button label="Cancel" variant="text" onPress={() => router.back()} />
        </>
      }
    >
      <View style={{ gap: spacing.md }}>
        <View style={styles.photoSection}>
          <Pressable
            onPress={changePhoto}
            disabled={choosingPhoto}
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
            accessibilityState={{ disabled: choosingPhoto }}
          >
            <Avatar initials={initialsFor(name)} source={photoUri ? { uri: photoUri } : undefined} size={112} />
            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={18} color={colors.textOnAction} accessible={false} />
            </View>
          </Pressable>
          <View style={styles.photoActions}>
            <Button label={choosingPhoto ? "Opening photos…" : "Change photo"} variant="text" onPress={changePhoto} disabled={choosingPhoto} />
            {photoUri && <Button label="Remove photo" variant="text" onPress={() => { setPhotoUri(undefined); setPhotoError(null); }} disabled={choosingPhoto} />}
          </View>
          {photoError && <Text style={styles.photoError} accessibilityRole="alert">{photoError}</Text>}
        </View>
        {saveError && <Text style={styles.photoError} accessibilityRole="alert">{saveError}</Text>}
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
  photoSection: { alignItems: "center", gap: spacing.xxs, marginTop: spacing.xs },
  photoActions: { flexDirection: "row", gap: spacing.lg },
  cameraBadge: {
    position: "absolute", right: 0, bottom: 0, width: 32, height: 32, borderRadius: 16,
    borderWidth: 2, borderColor: colors.bgCanvas, backgroundColor: colors.bgInverse,
    alignItems: "center", justifyContent: "center",
  },
  photoError: { ...type.caption, color: colors.danger, textAlign: "center" },
  help: { ...type.caption, color: colors.textSecondary, marginTop: spacing.xs },
});
