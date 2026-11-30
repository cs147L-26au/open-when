// New collection – from a friend's profile (Figma "New collection – from Maya's profile").
// Building and sending collections is the complex task; this screen is the entry point.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { InfoDialog } from "@/components/InfoDialog";
import { StampyLine } from "@/components/StampyLine";
import { TextField } from "@/components/TextField";
import { getFriend } from "@/data/compose";
import { colors, radius, spacing, type } from "@/theme/tokens";

export default function NewCollection() {
  const { to } = useLocalSearchParams<{ to?: string }>();
  const person = getFriend(to);
  const [name, setName] = useState("");
  const [comingSoon, setComingSoon] = useState(false);

  return (
    <ComposeScaffold
      title="New collection"
      bottom={<StampyLine text="Big week ahead for them? Fill it with little surprises." />}
      footer={<Button label="Create collection" disabled={!name.trim()} onPress={() => setComingSoon(true)} />}
    >
      <View style={{ gap: spacing.md }}>
        <View>
          <Text style={styles.label}>To</Text>
          <View style={styles.readOnly} accessible accessibilityLabel={`To ${person?.name ?? ""}`}>
            <Text style={styles.value}>{person?.name ?? "Choose a friend"}</Text>
          </View>
        </View>
        <TextField label="Collection name" value={name} onChangeText={setName} placeholder="Name your collection" autoFocus />
      </View>

      <InfoDialog
        visible={comingSoon}
        overline="COMING NEXT"
        title="Collections are on their way"
        message={`Building and sending a collection for ${person?.name ?? "a friend"} is the complex task, coming in the next sprint.`}
        buttonLabel="Okay"
        onClose={() => {
          setComingSoon(false);
          router.back();
        }}
      />
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  label: { ...type.labelSmall, color: colors.textPrimary, marginBottom: 6 },
  readOnly: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.md,
    backgroundColor: colors.bgSurface,
    paddingHorizontal: spacing.md,
    justifyContent: "center",
  },
  value: { ...type.bodyLarge, color: colors.textPrimary },
});
