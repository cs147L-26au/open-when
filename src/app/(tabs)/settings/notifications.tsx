// Notifications – choose your alerts. Saved when you tap Save changes.
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { NotificationPrefs } from "@/data/account";
import { useAccount } from "@/state/AccountContext";
import { useLetters } from "@/state/LettersContext";
import { colors, radius, spacing, type } from "@/theme/tokens";

const ROWS: { key: keyof NotificationPrefs; title: string; sub: string }[] = [
  { key: "lettersReady", title: "Letters ready to open", sub: "When a letter unlocks." },
  { key: "friendRequests", title: "Friend requests", sub: "When someone wants to connect." },
];

export default function Notifications() {
  const { notifications, setNotifications } = useAccount();
  const { showNotice } = useLetters();
  const [prefs, setPrefs] = useState(notifications);

  return (
    <ComposeScaffold
      title="Notifications"
      inTabs
      footer={
        <>
          <Button
            label="Save changes"
            disabled={JSON.stringify(prefs) === JSON.stringify(notifications)}
            onPress={() => {
              setNotifications(prefs);
              showNotice("Notifications updated");
              router.back();
            }}
          />
          <Button label="Cancel" variant="text" onPress={() => router.back()} />
        </>
      }
    >
      <Text style={styles.intro}>Choose what you want to hear about.</Text>
      {ROWS.map((r) => (
        <View key={r.key} style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{r.title}</Text>
            <Text style={styles.sub}>{r.sub}</Text>
          </View>
          <View style={styles.toggle}>
            <Switch
              value={prefs[r.key]}
              onValueChange={(v) => setPrefs((p) => ({ ...p, [r.key]: v }))}
              trackColor={{ false: colors.borderDefault, true: colors.bgInverse }}
              thumbColor={colors.bgSurface}
              ios_backgroundColor={colors.borderDefault}
              accessibilityLabel={r.title}
            />
            <Text style={styles.state}>{prefs[r.key] ? "On" : "Off"}</Text>
          </View>
        </View>
      ))}
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  intro: { ...type.body, color: colors.textSecondary, marginBottom: spacing.md },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  title: { ...type.h3, fontSize: 16, color: colors.textPrimary },
  sub: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
  toggle: { alignItems: "center", gap: 2 },
  state: { ...type.caption, color: colors.textSecondary },
});
