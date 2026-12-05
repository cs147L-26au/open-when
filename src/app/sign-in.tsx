// Sign in with email and password (Supabase Auth). Shown whenever nobody is signed in.
import { router, useLocalSearchParams } from "expo-router";
import { ComponentRef, useRef, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { Stampy } from "@/components/Stampy";
import { TextField } from "@/components/TextField";
import { useAuth } from "@/state/AuthContext";
import { colors, spacing, type } from "@/theme/tokens";

export default function SignIn() {
  const { signIn } = useAuth();
  // Set by Create account when the project asks people to confirm their email first.
  const { confirm } = useLocalSearchParams<{ confirm?: string }>();
  const [email, setEmail] = useState(confirm ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);

  const canSubmit = email.trim().length > 0 && password.length > 0 && !busy;

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    const result = await signIn(email, password);
    setBusy(false);
    // On success the app leaves this screen by itself (the session starts).
    if (result.error) setError(result.error);
  };

  return (
    <ComposeScaffold
      title="Open When"
      onBack={null}
      footer={
        <>
          <Button label={busy ? "Signing in…" : "Sign in"} onPress={submit} disabled={!canSubmit} />
          <Button label="New here? Create an account" variant="text" onPress={() => router.replace("/sign-up")} />
        </>
      }
    >
      <View style={styles.hero}>
        <Stampy pose="wave" size={120} />
        <Text style={styles.title} accessibilityRole="header">
          Welcome back
        </Text>
        <Text style={styles.body}>Sign in to see letters from your friends and the ones you’ve sent.</Text>
      </View>

      {confirm && !error && (
        <Text style={styles.info} accessibilityRole="alert">
          Check your email for a link to confirm your account, then sign in here.
        </Text>
      )}

      <View style={styles.fields}>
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
          returnKeyType="next"
          onSubmitEditing={() => passwordInput.current?.focus()}
          placeholder="you@example.com"
        />
        <TextField
          label="Password"
          inputRef={passwordInput}
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            setError(null);
          }}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
          error={error ?? undefined}
        />
      </View>
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", gap: spacing.xs, paddingTop: spacing.md, marginBottom: spacing.lg },
  title: { ...type.h1, color: colors.textPrimary, textAlign: "center" },
  body: { ...type.body, color: colors.textSecondary, textAlign: "center" },
  info: { ...type.body, color: colors.textLink, textAlign: "center", marginBottom: spacing.md },
  fields: { gap: spacing.md },
});
