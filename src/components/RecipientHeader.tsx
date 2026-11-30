import { StyleSheet, Text, View } from "react-native";

import { getFriend, OpenWhen, openWhenShort } from "@/data/compose";
import { colors, spacing, type } from "@/theme/tokens";

// "To Maya / Opens Fri, Nov 20" block at the top of the write, record, and review screens.
export function RecipientHeader({ toId, openWhen, label }: { toId?: string; openWhen?: OpenWhen; label?: string }) {
  const friend = getFriend(toId);
  if (!friend) return null;
  return (
    <View style={styles.wrap}>
      <Text style={styles.to}>To {friend.name}</Text>
      {openWhen && <Text style={styles.when}>{openWhenShort(friend, openWhen, label)}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  to: { ...type.h3, fontSize: 16, color: colors.textPrimary },
  when: { ...type.labelSmall, color: colors.textAccent, marginTop: 2 },
});
