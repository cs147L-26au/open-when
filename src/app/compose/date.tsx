// Moderate task: choose the day a letter unlocks. Hi-fi version of the Figma "Choose a date" preview.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ComposeScaffold } from "@/components/ComposeScaffold";
import { fromISO, getFriend, longDate, MONTHS_LONG, PROTOTYPE_TODAY, toISO } from "@/data/compose";
import { useCompose } from "@/state/ComposeContext";
import { colors, spacing, type } from "@/theme/tokens";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export default function ChooseDate() {
  const { draft, update } = useCompose();
  const today = fromISO(PROTOTYPE_TODAY);
  const selected = draft.openWhen?.type === "date" ? draft.openWhen.date : undefined;
  const start = selected ? fromISO(selected) : today;
  const [month, setMonth] = useState(new Date(start.getFullYear(), start.getMonth(), 1));
  const friend = getFriend(draft.toId);

  const y = month.getFullYear();
  const m = month.getMonth();
  const firstWeekday = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const atFirstMonth = y === today.getFullYear() && m === today.getMonth();

  const cells: (Date | null)[] = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(y, m, i + 1)),
  ];

  const pick = (d: Date) => {
    update({ openWhen: { type: "date", date: toISO(d) } });
    // Short pause so people see their pick land before the screen closes.
    setTimeout(() => router.back(), 200);
  };

  return (
    <ComposeScaffold title="Choose a date">
      <View style={styles.header}>
        <Pressable
          onPress={() => setMonth(new Date(y, m - 1, 1))}
          disabled={atFirstMonth}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          accessibilityState={{ disabled: atFirstMonth }}
        >
          <Ionicons name="chevron-back" size={22} color={atFirstMonth ? colors.actionDisabled : colors.textAccent} />
        </Pressable>
        <Text style={styles.month} accessibilityRole="header">
          {MONTHS_LONG[m]} {y}
        </Text>
        <Pressable onPress={() => setMonth(new Date(y, m + 1, 1))} hitSlop={10} accessibilityRole="button" accessibilityLabel="Next month">
          <Ionicons name="chevron-forward" size={22} color={colors.textAccent} />
        </Pressable>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((w, i) => (
          <Text key={i} style={styles.weekday}>
            {w}
          </Text>
        ))}
        {cells.map((d, i) => {
          if (!d) return <View key={i} style={styles.cell} />;
          const iso = toISO(d);
          const past = d <= today;
          const isToday = iso === PROTOTYPE_TODAY;
          const isSelected = iso === selected;
          return (
            <View key={i} style={styles.cell}>
              <Pressable
                onPress={() => pick(d)}
                disabled={past}
                accessibilityRole="button"
                accessibilityLabel={`${longDate(iso)}${past ? ", unavailable" : ""}`}
                accessibilityState={{ disabled: past, selected: isSelected }}
                style={({ pressed }) => [
                  styles.day,
                  isToday && styles.today,
                  isSelected && styles.selected,
                  pressed && !isSelected && { backgroundColor: colors.accentChestnutSoft },
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    past && { color: colors.textPlaceholder },
                    isToday && { color: colors.textAccent },
                    isSelected && { color: colors.textOnAction },
                  ]}
                >
                  {d.getDate()}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      <Text style={styles.caption}>
        Today is {longDate(PROTOTYPE_TODAY)}. Pick any day after today.{"\n"}It unlocks at 9:00 AM in{" "}
        {friend?.possessive ?? "their"} time zone.
      </Text>
    </ComposeScaffold>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.md },
  month: { ...type.h3, color: colors.textPrimary },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  weekday: { ...type.caption, color: colors.textSecondary, width: `${100 / 7}%`, textAlign: "center", marginBottom: spacing.xs },
  cell: { width: `${100 / 7}%`, alignItems: "center", paddingVertical: 2 },
  day: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  today: { borderWidth: 1, borderColor: colors.borderAccent },
  selected: { backgroundColor: colors.actionPrimary, borderColor: colors.actionPrimary },
  dayText: { ...type.labelSmall, color: colors.textPrimary },
  caption: { ...type.caption, color: colors.textSecondary, textAlign: "center", marginTop: spacing.md },
});
