// Create an account: name, username (how friends find you), email and password.
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { Stampy } from "@/components/Stampy";
import { TextField } from "@/components/TextField";
import { normalizeUsername, USERNAME_PATTERN } from "@/data/friends";
import { useAuth } from "@/state/AuthContext";
import { colors, spacing, type } from "@/theme/tokens";

export default function SignUp() {
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const clean = normalizeUsername(username);
  const badUsername = clean.length > 0 && (!USERNAME_PATTERN.test(clean) || clean.length < 2 || clean.length > 30);
  const shortPassword = password.length > 0 && password.length < 6;
  const canSubmit = name.trim().length > 0 && clean.length >= 2 && !badUsername && email.trim().length > 0 && password.length >= 6 && !busy;

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    const result = await signUp({ email, password, username: clean, displayName: name });
    setBusy(false);
    if (result.error) setError(result.error);
    else if (result.needsConfirmation) router.replace({ pathname: "/sign-in", params: { confirm: email.trim() } });
    // Otherwise the account is signed in and the app moves on by itself.
  };

  return (
    <ComposeScaffold
      title="Create account"
      onBack={() => router.replace("/sign-in")}
      footer={
        <>
          <Button label={busy ? "Creating account…" : "Create account"} onPress={submit} disabled={!canSubmit} />
          <Button label="Already have an account? Sign in" variant="text" onPress={() => router.replace("/sign-in")} />
        </>
      }
    >
      <View style={styles.hero}>
        <Stampy pose="love" size={96} />
        <Text style={styles.body}>Friends find you by your username, so they can send you letters.</Text>
      </View>

      <View style={styles.fields}>
        <TextField label="Your name" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" textContentType="name" placeholder="Jamie Rivera" />
        <View>
          <TextField
            label="Username"
            prefix="@"
            value={username}
            onChangeText={(t) => {
              setUsername(t);
              setError(null);
            }}
            autoCapitalize="none"
            autoComplete="username-new"
            textContentType="username"
            placeholder="jamie"
            error={badUsername ? "Use 2 to 30 letters, numbers, or periods." : undefined}
          />
        </View>
        <TextField
          label="Email"
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            setError(null);
          }}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          placeholder="you@example.com"
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            setError(null);
          }}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          placeholder="At least 6 characters"
          error={shortPassword ? "Use at least 6 characters." : undefined}
        />
        {error && (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        )}
      </View>
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", gap: spacing.xs, marginBottom: spacing.lg },
  body: { ...type.body, color: colors.textSecondary, textAlign: "center" },
  fields: { gap: spacing.md },
  error: { ...type.body, color: colors.danger },
});
