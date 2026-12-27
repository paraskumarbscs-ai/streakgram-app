import type { DailyActivity } from "@/lib/data/types";

export function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function normalizeTimeZone(tz?: string | null): string {
  if (tz && isValidTimeZone(tz)) return tz;
  return "UTC";
}

/**
 * Converts a UTC ISO timestamp or Date into a YYYY-MM-DD calendar key in the user's timezone.
 */
export function getLocalCalendarDate(
  utcDate: Date | string,
  timeZone: string = "UTC"
): string {
  const safeTz = normalizeTimeZone(timeZone);
  const dateObj = typeof utcDate === "string" ? new Date(utcDate) : utcDate;
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: safeTz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(dateObj);
}

/**
 * Pure calendar arithmetic on YYYY-MM-DD strings (immune to local DST shifts).
 */
export function addCalendarDays(dateKey: string, deltaDays: number): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const utc = Date.UTC(year, month - 1, day + deltaDays);
  const d = new Date(utc);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

export function diffCalendarDays(fromDateKey: string, toDateKey: string): number {
  const [y1, m1, d1] = fromDateKey.split("-").map(Number);
  const [y2, m2, d2] = toDateKey.split("-").map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86_400_000);
}

export interface StreakCalculationInput {
  previousStreak: number;
  previousLongestStreak: number;
  lastCheckInDate: string | null; // YYYY-MM-DD
  todayDate: string; // YYYY-MM-DD
  freezesAvailable: number;
}

export interface StreakCalculationOutput {
  newStreak: number;
  newLongestStreak: number;
  isFirstCheckInToday: boolean;
  freezesUsedCount: number;
  frozenDates: string[];
  streakBroken: boolean;
}

/**
 * Evaluates streak transition on a qualifying daily check-in:
 * - Same local calendar day (diff === 0): keeps streak unchanged (no double-counting).
 * - Next local calendar day (diff === 1): increments streak by 1.
 * - Missed day(s) (diff > 1): if user has enough Streak Freezes to cover all missed days
 *   (diff - 1 <= freezesAvailable), consumes freezes for those missed days and continues streak!
 *   Otherwise resets streak to 1.
 */
export function calculateStreakOnCheckIn(
  input: StreakCalculationInput
): StreakCalculationOutput {
  const {
    previousStreak,
    previousLongestStreak,
    lastCheckInDate,
    todayDate,
    freezesAvailable,
  } = input;

  if (!lastCheckInDate) {
    const nextStreak = 1;
    return {
      newStreak: nextStreak,
      newLongestStreak: Math.max(previousLongestStreak, nextStreak),
      isFirstCheckInToday: true,
      freezesUsedCount: 0,
      frozenDates: [],
      streakBroken: false,
    };
  }

  const gap = diffCalendarDays(lastCheckInDate, todayDate);

  // Clock skew guard or same day check-in
  if (gap <= 0) {
    const preserved = Math.max(1, previousStreak);
    return {
      newStreak: preserved,
      newLongestStreak: Math.max(previousLongestStreak, preserved),
      isFirstCheckInToday: false,
      freezesUsedCount: 0,
      frozenDates: [],
      streakBroken: false,
    };
  }

  if (gap === 1) {
    const nextStreak = previousStreak + 1;
    return {
      newStreak: nextStreak,
      newLongestStreak: Math.max(previousLongestStreak, nextStreak),
      isFirstCheckInToday: true,
      freezesUsedCount: 0,
      frozenDates: [],
      streakBroken: false,
    };
  }

  // Gap > 1: missedDays = gap - 1
  const missedDays = gap - 1;
  if (previousStreak > 0 && freezesAvailable >= missedDays) {
    const frozenDates: string[] = [];
    for (let i = 1; i <= missedDays; i++) {
      frozenDates.push(addCalendarDays(lastCheckInDate, i));
    }
    const nextStreak = previousStreak + 1;
    return {
      newStreak: nextStreak,
      newLongestStreak: Math.max(previousLongestStreak, nextStreak),
      isFirstCheckInToday: true,
      freezesUsedCount: missedDays,
      frozenDates,
      streakBroken: false,
    };
  }

  // Streak broken, starts fresh at 1 today
  return {
    newStreak: 1,
    newLongestStreak: Math.max(previousLongestStreak, 1),
    isFirstCheckInToday: true,
    freezesUsedCount: 0,
    frozenDates: [],
    streakBroken: previousStreak > 0,
  };
}

export interface HeatmapDay {
  date: string;
  minutes: number;
  checkIns: number;
  xp: number;
  freezeUsed: boolean;
  intensity: 0 | 1 | 2 | 3 | 4;
}

export function buildThirtyDayHeatmap(
  activities: DailyActivity[],
  todayDate: string
): HeatmapDay[] {
  const byDate = new Map<string, DailyActivity>();
  for (const act of activities) {
    byDate.set(act.activity_date, act);
  }

  const days: HeatmapDay[] = [];
  for (let offset = -29; offset <= 0; offset++) {
    const date = addCalendarDays(todayDate, offset);
    const act = byDate.get(date);
    const minutes = act?.minutes_spent ?? 0;
    const freezeUsed = act?.freeze_used ?? false;
    let intensity: 0 | 1 | 2 | 3 | 4 = 0;
    if (minutes >= 90) intensity = 4;
    else if (minutes >= 60) intensity = 3;
    else if (minutes >= 30) intensity = 2;
    else if (minutes > 0 || freezeUsed) intensity = 1;

    days.push({
      date,
      minutes,
      checkIns: act?.check_ins_count ?? 0,
      xp: act?.xp_earned ?? 0,
      freezeUsed,
      intensity,
    });
  }
  return days;
}
