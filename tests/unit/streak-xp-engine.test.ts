import { describe, expect, it } from "vitest";
import {
  addCalendarDays,
  buildThirtyDayHeatmap,
  calculateStreakOnCheckIn,
  diffCalendarDays,
  getLocalCalendarDate,
} from "@/lib/engine/streak-engine";
import {
  calculateCheckInXp,
  evaluateUnlockedAchievements,
  getIsoWeekKey,
} from "@/lib/engine/xp-engine";
import { createInitialDemoState } from "@/lib/data/demo-seed";

describe("Streak Engine — Timezone & Calendar Calculations", () => {
  it("converts UTC timestamps accurately into user local calendar dates", () => {
    // 2026-12-27T21:30:00Z is already 2026-12-28 in Asia/Tokyo (+9) and 2026-12-27 in America/New_York (-5)
    const utcTimestamp = "2026-12-27T21:30:00.000Z";
    expect(getLocalCalendarDate(utcTimestamp, "UTC")).toBe("2026-12-27");
    expect(getLocalCalendarDate(utcTimestamp, "Asia/Tokyo")).toBe("2026-12-28");
    expect(getLocalCalendarDate(utcTimestamp, "America/New_York")).toBe(
      "2026-12-27"
    );
  });

  it("handles DST-safe calendar arithmetic across month/year boundaries", () => {
    expect(addCalendarDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addCalendarDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(diffCalendarDays("2026-12-30", "2027-01-02")).toBe(3);
  });

  it("increments streak on consecutive calendar day and never double-counts same day", () => {
    const day2 = calculateStreakOnCheckIn({
      previousStreak: 6,
      previousLongestStreak: 10,
      lastCheckInDate: "2026-12-26",
      todayDate: "2026-12-27",
      freezesAvailable: 1,
    });
    expect(day2.newStreak).toBe(7);
    expect(day2.isFirstCheckInToday).toBe(true);
    expect(day2.freezesUsedCount).toBe(0);

    // Same-day second check-in keeps streak at 7
    const sameDay = calculateStreakOnCheckIn({
      previousStreak: 7,
      previousLongestStreak: 10,
      lastCheckInDate: "2026-12-27",
      todayDate: "2026-12-27",
      freezesAvailable: 1,
    });
    expect(sameDay.newStreak).toBe(7);
    expect(sameDay.isFirstCheckInToday).toBe(false);
  });

  it("consumes Streak Freeze when missing 1 day and resets if insufficient freezes", () => {
    const saved = calculateStreakOnCheckIn({
      previousStreak: 14,
      previousLongestStreak: 14,
      lastCheckInDate: "2026-12-25",
      todayDate: "2026-12-27",
      freezesAvailable: 1,
    });
    expect(saved.freezesUsedCount).toBe(1);
    expect(saved.frozenDates).toEqual(["2026-12-26"]);
    expect(saved.newStreak).toBe(15);
    expect(saved.streakBroken).toBe(false);

    const broken = calculateStreakOnCheckIn({
      previousStreak: 14,
      previousLongestStreak: 14,
      lastCheckInDate: "2026-12-25",
      todayDate: "2026-12-27",
      freezesAvailable: 0,
    });
    expect(broken.newStreak).toBe(1);
    expect(broken.newLongestStreak).toBe(14);
    expect(broken.streakBroken).toBe(true);
  });

  it("builds 30-day contribution heatmap ending on today", () => {
    const seed = createInitialDemoState();
    const alexActivities = seed.dailyActivities.filter(
      (a) => a.user_id === "user_alex"
    );
    const today = getLocalCalendarDate(new Date(), "UTC");
    const heatmap = buildThirtyDayHeatmap(alexActivities, today);
    expect(heatmap).toHaveLength(30);
    expect(heatmap[29].date).toBe(today);
  });
});

describe("XP Engine & Achievement Evaluation", () => {
  it("awards daily XP + category bonus + goal bonus once per day and prevents duplicate daily XP", () => {
    const existingKeys = new Set<string>();
    const first = calculateCheckInXp({
      userId: "user_1",
      localDate: "2026-12-27",
      category: "Coding",
      minutesSpent: 45,
      dailyGoalMinutes: 30,
      existingTodayCheckIns: 0,
      existingTodayMinutes: 0,
      existingIdempotencyKeys: existingKeys,
      activeDaysLast7: 5,
      weekKey: getIsoWeekKey("2026-12-27"),
    });

    // 20 daily + 15 coding + 15 goal = 50 XP
    expect(first.totalXp).toBe(50);
    first.items.forEach((i) => existingKeys.add(i.idempotencyKey));

    // Second check-in same day must NOT re-award 20 daily or 15 coding or 15 goal
    const second = calculateCheckInXp({
      userId: "user_1",
      localDate: "2026-12-27",
      category: "Coding",
      minutesSpent: 30,
      dailyGoalMinutes: 30,
      existingTodayCheckIns: 1,
      existingTodayMinutes: 45,
      existingIdempotencyKeys: existingKeys,
      activeDaysLast7: 5,
      weekKey: getIsoWeekKey("2026-12-27"),
    });

    expect(second.totalXp).toBe(5);
  });

  it("evaluates milestone achievement unlocks without duplicating existing badges", () => {
    const seed = createInitialDemoState();
    const alex = seed.profiles.find((p) => p.id === "user_alex")!;
    const upgradedAlex = {
      ...alex,
      current_streak: 7,
      longest_streak: 19,
      total_xp: 1050,
    };

    const newlyUnlocked = evaluateUnlockedAchievements({
      profile: upgradedAlex,
      activities: seed.dailyActivities.filter((a) => a.user_id === "user_alex"),
      totalCheckIns: 15,
      codingMinutes: 640,
      existingAchievements: seed.userAchievements.filter(
        (ua) => ua.user_id === "user_alex"
      ),
    });

    const slugs = newlyUnlocked.map((a) => a.slug);
    expect(slugs).toContain("streak_7");
    expect(slugs).toContain("xp_1000");
    expect(slugs).toContain("coding_master");
    expect(slugs).not.toContain("first_checkin"); // already unlocked
  });
});
