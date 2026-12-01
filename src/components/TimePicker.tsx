import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { timeParts, toTime } from "@/data/compose";
import { colors, fonts, radius, spacing, type } from "@/theme/tokens";

type Props = {
  /** "HH:MM", 24-hour. */
  value: string;
  onChange: (time: string) => void;
};

// Hour : minute and AM/PM (12-hour clock). Type any value, or step with the arrows.
// Arrows wrap around (12 → 1, 59 → 00). Built in JS so it works without a native rebuild.
export function TimePicker({ value, onChange }: Props) {
  const { hour, minute, pm } = timeParts(value);
  const set = (h: number, m: number, p: boolean) => onChange(toTime(h, m, p));

  return (
    <View style={styles.row}>
      <Field
        label="Hour"
        value={hour}
        min={1}
        max={12}
        pad={false}
        onChange={(h) => set(h, minute, pm)}
      />
      <Text style={styles.colon}>:</Text>
      <Field label="Minute" value={minute} min={0} max={59} pad onChange={(m) => set(hour, m, pm)} />
      <View style={styles.meridiem} accessibilityRole="radiogroup">
        {(["AM", "PM"] as const).map((label) => {
          const on = (label === "PM") === pm;
          return (
            <Pressable
              key={label}
              onPress={() => set(hour, minute, label === "PM")}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              style={({ pressed }) => [styles.half, on && styles.halfOn, pressed && !on && { backgroundColor: colors.bgSunken }]}
            >
              <Text style={[type.button, { color: on ? colors.textOnAction : colors.textLink }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

type FieldProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  /** Show 5 as "05" (minutes). */
  pad: boolean;
  onChange: (v: number) => void;
};

function Field({ label, value, min, max, pad, onChange }: FieldProps) {
  const shown = pad ? String(value).padStart(2, "0") : String(value);
  // While typing, keep the raw text so "1" can become "12" without snapping in between.
  const [text, setText] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const span = max - min + 1;
  // Refs so a held arrow (which steps on a timer) always starts from the latest value.
  const latest = useRef({ value, onChange });
  latest.current = { value, onChange };
  const step = (d: number) => {
    setText(null);
    const next = ((latest.current.value - min + d + span) % span) + min;
    latest.current.value = next;
    latest.current.onChange(next);
  };

  return (
    <View style={styles.field}>
      <Arrow icon="chevron-up" label={`${label} up`} onPress={() => step(1)} />
      <TextInput
        value={text ?? shown}
        onChangeText={(t) => {
          const digits = t.replace(/\D/g, "").slice(-2);
          setText(digits);
          const n = Number(digits);
          if (digits && n >= min && n <= max) onChange(n);
        }}
        onFocus={() => {
          setFocused(true);
          setText("");
        }}
        onBlur={() => {
          setFocused(false);
          setText(null);
        }}
        keyboardType="number-pad"
        returnKeyType="done"
        maxLength={2}
        selectTextOnFocus
        placeholder={shown}
        placeholderTextColor={colors.textPlaceholder}
        style={[styles.input, focused && { borderColor: colors.borderAccent }]}
        accessibilityLabel={`${label}, ${shown}`}
        accessibilityHint={`Type ${min} to ${max}`}
      />
      <Arrow icon="chevron-down" label={`${label} down`} onPress={() => step(-1)} />
    </View>
  );
}

function Arrow({ icon, label, onPress }: { icon: "chevron-up" | "chevron-down"; label: string; onPress: () => void }) {
  // Holding the arrow keeps stepping, so reaching :45 doesn't take 45 taps.
  const repeat = useRef<ReturnType<typeof setInterval> | null>(null);
  const stop = () => {
    if (repeat.current) clearInterval(repeat.current);
    repeat.current = null;
  };
  useEffect(() => stop, []);
  return (
    <Pressable
      onPress={onPress}
      onLongPress={() => {
        stop();
        repeat.current = setInterval(onPress, 90);
      }}
      onPressOut={stop}
      delayLongPress={350}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.arrow, pressed && { backgroundColor: colors.bgSunken }]}
    >
      <Ionicons name={icon} size={20} color={colors.textAccent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xs },
  field: { alignItems: "center" },
  arrow: { width: 64, height: 32, alignItems: "center", justifyContent: "center", borderRadius: radius.md },
  input: {
    width: 64,
    height: 56,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    borderRadius: radius.md,
    backgroundColor: colors.bgSurface,
    textAlign: "center",
    fontFamily: fonts.sansSemiBold,
    fontSize: 24,
    color: colors.textPrimary,
  },
  colon: { fontFamily: fonts.sansSemiBold, fontSize: 24, color: colors.textPrimary, marginHorizontal: -2 },
  meridiem: { marginLeft: spacing.sm, gap: spacing.xxs },
  half: {
    width: 56,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    alignItems: "center",
    justifyContent: "center",
  },
  halfOn: { backgroundColor: colors.bgInverse, borderColor: colors.bgInverse },
});
