import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBar } from "@/components/AppBar";
import { colors, spacing } from "@/theme/tokens";

type Props = {
  title: string;
  /** Defaults to router.back(). Pass null to hide the back button (e.g. Sealed and sent). */
  onBack?: (() => void) | null;
  /** Right side of the app bar, e.g. the "…" options button on a collection. */
  right?: ReactNode;
  /** Hide the app bar hairline on more open layouts. */
  headerDivider?: boolean;
  /** Pinned under the scroll area: the screen’s Continue / Send buttons. */
  footer?: ReactNode;
  /** Pinned just above the footer, e.g. the Stampy line. */
  bottom?: ReactNode;
  /** Screens inside a tab (Friends, Settings) sit above the tab bar, so skip the bottom safe area. */
  inTabs?: boolean;
  /** Overlays such as the Toast, kept above the bottom content and footer actions. */
  overlay?: ReactNode;
  children: ReactNode;
};

// Shared frame for the moderate-task screens: app bar with hairline, scrolling body,
// and bottom actions that ride above the keyboard.
export function ComposeScaffold({ title, onBack, right, headerDivider = true, footer, bottom, inTabs, overlay, children }: Props) {
  const back = onBack === undefined ? () => router.back() : onBack ?? undefined;
  return (
    <SafeAreaView style={styles.screen} edges={inTabs ? ["top"] : ["top", "bottom"]}>
      <StatusBar style="dark" />
      <AppBar title={title} onBack={back} right={right} divider={headerDivider} />
      {/* No keyboardVerticalOffset: this view’s layout already sits below the app bar, so adding
          the app bar height again left a large gap between the footer button and the keyboard. */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.body}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          {overlay}
        </View>
        {bottom}
        {footer && <View style={[styles.footer, inTabs && { paddingBottom: spacing.md }]}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgCanvas },
  body: { flex: 1 },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg, flexGrow: 1 },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.xs, gap: spacing.xs },
});
