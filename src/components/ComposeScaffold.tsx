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
  /** Right side of the app bar, e.g. the "…" options button on a collection. */
  right?: ReactNode;
  /** Pinned under the scroll area: the screen's Continue / Send buttons. */
  footer?: ReactNode;
  /** Pinned just above the footer, e.g. the Stampy line. */
  bottom?: ReactNode;
  /** Screens inside a tab (Friends, Settings) sit above the tab bar, so skip the bottom safe area. */
  inTabs?: boolean;
  /** Overlays such as the Toast, drawn over the whole screen. */
  overlay?: ReactNode;
  children: ReactNode;
};

const APP_BAR_HEIGHT = 56;

// Shared frame for the moderate-task screens: app bar with hairline, scrolling body,
// and bottom actions that ride above the keyboard.
export function ComposeScaffold({ title, onBack, right, footer, bottom, inTabs, overlay, children }: Props) {
  const back = onBack === undefined ? () => router.back() : onBack ?? undefined;
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView style={styles.screen} edges={inTabs ? ["top"] : ["top", "bottom"]}>
      <StatusBar style="dark" />
      <AppBar title={title} onBack={back} right={right} divider />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={insets.top + APP_BAR_HEIGHT}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
        {bottom}
        {footer && <View style={[styles.footer, inTabs && { paddingBottom: spacing.md }]}>{footer}</View>}
      </KeyboardAvoidingView>
      {overlay}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgCanvas },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg, flexGrow: 1 },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.xs, gap: spacing.xs },
});
