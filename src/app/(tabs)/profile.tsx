import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComingSoon } from "@/components/ComingSoon";
import { useLetters } from "@/state/LettersContext";
import { colors, spacing, type } from "@/theme/tokens";

export default function ProfileScreen() {
  const { resetDemo } = useLetters();
  return (
    <ComingSoon title="Profile" message="Profile settings are coming later.">
      {/* For the team running usability tests: puts Pri's letter back and returns to the lock screen. */}
      <View style={styles.reset}>
        <Text style={styles.label}>FOR TESTERS</Text>
        <Button
          label="Reset demo"
          onPress={() => {
            resetDemo();
            router.replace("/");
          }}
        />
      </View>
    </ComingSoon>
  );
}

const styles = StyleSheet.create({
  reset: { alignSelf: "stretch", marginTop: spacing.xl, gap: spacing.xs },
  label: { ...type.overline, color: colors.textPlaceholder, textAlign: "center" },
});
