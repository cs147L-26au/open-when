import { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBar } from "@/components/AppBar";
import { Stampy } from "@/components/Stampy";
import { colors, spacing, type } from "@/theme/tokens";

// Placeholder for tabs that belong to the moderate and complex tasks (built in later sprints).
export function ComingSoon({ title, message, children }: { title: string; message: string; children?: ReactNode }) {
  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <AppBar title={title} />
      <View style={styles.body}>
        <Stampy pose="sleeping" size={150} />
        <Text style={styles.hand}>Stampy is still building this.</Text>
        <Text style={styles.msg}>{message}</Text>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgCanvas },
  body: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.xl, gap: spacing.xs },
  hand: { ...type.hand, color: colors.textAccent, marginTop: spacing.xs },
  msg: { ...type.body, color: colors.textSecondary, textAlign: "center" },
});
