// Public holidays from the Nager.Date API (free, no key): https://date.nager.at
// The "Choose a date" calendar uses them to suggest meaningful days to open a letter on.
import { useEffect, useState } from "react";

export type Holiday = { date: string; name: string };

const COUNTRY = "US";
const cache = new Map<number, Holiday[]>();

async function fetchHolidays(year: number): Promise<Holiday[]> {
  const cached = cache.get(year);
  if (cached) return cached;
  const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${COUNTRY}`);
  if (!res.ok) throw new Error(`Holiday request failed (${res.status})`);
  const data: { date: string; name: string; global: boolean }[] = await res.json();
  // Only nationwide holidays; state-only ones (like Lincoln's Birthday) would be confusing.
  const holidays = data.filter((h) => h.global).map((h) => ({ date: h.date, name: h.name }));
  cache.set(year, holidays);
  return holidays;
}

export type HolidayState = { status: "loading" | "ready" | "error"; holidays: Holiday[]; retry: () => void };

/** Holidays for `year`, with loading and error states so the calendar still works offline. */
export function useHolidays(year: number): HolidayState {
  const [state, setState] = useState<{ status: HolidayState["status"]; holidays: Holiday[] }>(() => {
    const cached = cache.get(year);
    return cached ? { status: "ready", holidays: cached } : { status: "loading", holidays: [] };
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const cached = cache.get(year);
    if (cached) {
      setState({ status: "ready", holidays: cached });
      return;
    }
    setState({ status: "loading", holidays: [] });
    fetchHolidays(year)
      .then((holidays) => active && setState({ status: "ready", holidays }))
      .catch(() => active && setState({ status: "error", holidays: [] }));
    return () => {
      active = false;
    };
  }, [year, attempt]);

  return { ...state, retry: () => setAttempt((a) => a + 1) };
}
