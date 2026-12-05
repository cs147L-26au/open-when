// Moderate task: choose the day and time a letter unlocks. Hi-fi version of the Figma "Choose a date" preview.
// Tap a day, set the time underneath (in the recipient’s time zone), then Done. Starts on tomorrow at
// 9:00 AM, so the default can be kept as is. Today works too, as long as the time hasn’t passed.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/Button";
import { ComposeScaffold } from "@/components/ComposeScaffold";
import { TimePicker } from "@/components/TimePicker";
import { useHolidays } from "@/data/holidays";
import { daysFromToday, DEFAULT_TIME, fromISO, getFriend, longDate, MONTHS_LONG, PROTOTYPE_TODAY, timeLabel, toISO } from "@/data/compose";
import { useCompose } from "@/state/ComposeContext";
import { colors, spacing, type } from "@/theme/tokens";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export default function ChooseDate() {
  const { draft, update } = useCompose();
  const today = fromISO(PROTOTYPE_TODAY);
  const current = draft.openWhen?.type === "date" ? draft.openWhen : undefined;
  // Kept here until Done, so backing out leaves the letter’s date and time as they were.
  const [selected, setSelected] = useState(current?.date ?? daysFromToday(1));
  const [time, setTime] = useState(current?.time ?? DEFAULT_TIME);
  const start = fromISO(selected);
  const [month, setMonth] = useState(new Date(start.getFullYear(), start.getMonth(), 1));
  const friend = getFriend(draft.toId);

  const y = month.getFullYear();
  const m = month.getMonth();
  const firstWeekday = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const atFirstMonth = y === today.getFullYear() && m === today.getMonth();

  // Suggest public holidays (Nager.Date API) as days worth opening a letter on.
  const holidayState = useHolidays(y);
  const holidayByDate = new Map(holidayState.holidays.map((h) => [h.date, h.name]));
  const monthHolidays = holidayState.holidays.filter((h) => {
    const d = fromISO(h.date);
    return d.getMonth() === m && d >= today;
  });

  const cells: (Date | null)[] = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(y, m, i + 1)),
  ];

  // Today only counts if the unlock time is still ahead.
  const now = new Date();
  const nowTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const timePassed = selected === PROTOTYPE_TODAY && time <= nowTime;

  const done = () => {
    if (timePassed) return;
    update({ openWhen: { type: "date", date: selected, time } });
    router.back();
  };

  const whose = friend ? `${friend.name}’s` : "their";

  return (
    <ComposeScaffold
      title="Choose a date"
      footer={
        <Button
          label={timePassed ? `Pick a time after ${timeLabel(nowTime)}` : `Opens ${longDate(selected)} · ${timeLabel(time)}`}
          disabled={timePassed}
          onPress={done}
          accessibilityHint="Saves this day and time"
        />
      }
    >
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
          const past = d < today;
          const isToday = iso === PROTOTYPE_TODAY;
          const isSelected = iso === selected;
          const holiday = holidayByDate.get(iso);
          return (
            <View key={i} style={styles.cell}>
              <Pressable
                onPress={() => setSelected(iso)}
                disabled={past}
                accessibilityRole="button"
                accessibilityLabel={`${longDate(iso)}${holiday ? `, ${holiday}` : ""}${past ? ", unavailable" : ""}`}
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
                {holiday && !past && (
                  <View style={[styles.holidayDot, isSelected && { backgroundColor: colors.textOnAction }]} />
                )}
              </Pressable>
            </View>
          );
        })}
      </View>

      <Text style={styles.caption}>Today is {longDate(PROTOTYPE_TODAY)}. Pick today or any day after.</Text>

      <View style={styles.holidays}>
        <Text style={styles.timeLabel} accessibilityRole="header">
          Holidays this month
        </Text>
        {holidayState.status === "loading" && (
          <View style={styles.holidayRow} accessibilityLabel="Loading holidays">
            <ActivityIndicator color={colors.textAccent} />
          </View>
        )}
        {holidayState.status === "error" && (
          <Pressable onPress={holidayState.retry} accessibilityRole="button" accessibilityHint="Tries loading holidays again">
            <Text style={styles.holidayNote}>Couldn’t load holidays. Tap to try again.</Text>
          </Pressable>
        )}
        {holidayState.status === "ready" && monthHolidays.length === 0 && (
          <Text style={styles.holidayNote}>No public holidays left in {MONTHS_LONG[m]}.</Text>
        )}
        {holidayState.status === "ready" && monthHolidays.length > 0 && (
          <View style={styles.chips}>
            {monthHolidays.map((h) => {
              const active = h.date === selected;
              return (
                <Pressable
                  key={h.date}
                  onPress={() => setSelected(h.date)}
                  accessibilityRole="button"
                  accessibilityLabel={`${h.name}, ${longDate(h.date)}`}
                  accessibilityState={{ selected: active }}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Ionicons name="sparkles-outline" size={14} color={active ? colors.textOnAction : colors.textAccent} />
                  <Text style={[styles.chipText, active && { color: colors.textOnAction }]}>
                    {h.name} · {fromISO(h.date).getDate()}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      <Text style={styles.timeLabel} accessibilityRole="header">
        Time
      </Text>
      <TimePicker value={time} onChange={setTime} />
      <Text style={[styles.caption, timePassed && { color: colors.danger }]}>
        {timePassed
          ? `${timeLabel(time)} has already passed today. Pick a later time or another day.`
          : `It unlocks at ${timeLabel(time)} in ${whose} time zone.`}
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
  holidayDot: { position: "absolute", bottom: 5, width: 5, height: 5, borderRadius: 3, backgroundColor: colors.accentPistachio },
  holidays: { marginTop: spacing.sm },
  holidayRow: { alignItems: "flex-start", paddingVertical: spacing.xs },
  holidayNote: { ...type.caption, color: colors.textSecondary },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderAccent,
    backgroundColor: colors.bgSurface,
  },
  chipActive: { backgroundColor: colors.actionPrimary },
  chipText: { ...type.labelSmall, color: colors.textAccent },
  timeLabel: { ...type.labelSmall, color: colors.textPrimary, marginTop: spacing.lg, marginBottom: spacing.xs },
});
