import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { AppBar } from "@/components/AppBar";
import { colors, spacing } from "@/theme/tokens";

type Props = {
  title: string;
  /** Defaults to router.back(). Pass null to hide the back button (e.g. Sealed and sent). */
  onBack?: (() => void) | null;
  /** Pinned under the scroll area: the screen's Continue / Send buttons. */
  footer?: ReactNode;
  /** Pinned just above the footer, e.g. the Stampy line. */
  bottom?: ReactNode;
  children: ReactNode;
};

const APP_BAR_HEIGHT = 56;

// Shared frame for the moderate-task screens: app bar with hairline, scrolling body,
// and bottom actions that ride above the keyboard.
export function ComposeScaffold({ title, onBack, footer, bottom, children }: Props) {
  const back = onBack === undefined ? () => router.back() : onBack ?? undefined;
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <AppBar title={title} onBack={back} divider />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={insets.top + APP_BAR_HEIGHT}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
        {bottom}
        {footer && <View style={styles.footer}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgCanvas },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg, flexGrow: 1 },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.xs, gap: spacing.xs },
});
