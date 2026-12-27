import type {
  Achievement,
  DailyActivity,
  LearningCategory,
  Profile,
  UserAchievement,
} from "@/lib/data/types";

export const XP_CONSTANTS = {
  DAILY_CHECK_IN: 20,
  EXTRA_CHECK_IN_SAME_DAY: 5,
  MAX_EXTRA_CHECK_INS_PER_DAY: 3,
  DAILY_GOAL_BONUS: 15,
  WEEKLY_CONSISTENCY_BONUS: 50,
  REFERRAL_REWARD: 100,
} as const;

export const CATEGORY_BONUS_XP: Record<LearningCategory, number> = {
  Coding: 15,
  "Project Building": 15,
  "AI/ML": 15,
  Study: 10,
  Reading: 10,
  Other: 5,
};

export const ACHIEVEMENTS_CATALOG: Achievement[] = [
  {
    id: "ach_first_checkin",
    slug: "first_checkin",
    title: "First Check-In",
    description: "Logged your first learning check-in on StreakGram.",
    icon: "Sparkles",
    xp_reward: 25,
    category: "consistency",
    threshold: 1,
  },
  {
    id: "ach_streak_3",
    slug: "streak_3",
    title: "3-Day Streak",
    description: "Maintained a 3-day consecutive learning streak.",
    icon: "Flame",
    xp_reward: 40,
    category: "streak",
    threshold: 3,
  },
  {
    id: "ach_streak_7",
    slug: "streak_7",
    title: "7-Day Streak",
    description: "Completed a full 7-day learning week without breaking.",
    icon: "Zap",
    xp_reward: 100,
    category: "streak",
    threshold: 7,
  },
  {
    id: "ach_streak_30",
    slug: "streak_30",
    title: "30-Day Streak",
    description: "Built an unstoppable 30-day daily learning habit.",
    icon: "Trophy",
    xp_reward: 300,
    category: "streak",
    threshold: 30,
  },
  {
    id: "ach_streak_100",
    slug: "streak_100",
    title: "100-Day Streak",
    description: "Joined the elite 100-day century learning club.",
    icon: "Crown",
    xp_reward: 1000,
    category: "streak",
    threshold: 100,
  },
  {
    id: "ach_xp_1000",
    slug: "xp_1000",
    title: "First 1,000 XP",
    description: "Earned 1,000 total XP through daily learning consistency.",
    icon: "Award",
    xp_reward: 100,
    category: "xp",
    threshold: 1000,
  },
  {
    id: "ach_coding_master",
    slug: "coding_master",
    title: "Coding Master",
    description: "Logged 600+ minutes in Coding, Project Building, or AI/ML.",
    icon: "Code2",
    xp_reward: 150,
    category: "coding",
    threshold: 600,
  },
  {
    id: "ach_consistency_champion",
    slug: "consistency_champion",
    title: "Consistency Champion",
    description: "Recorded active learning on at least 14 days in 30 days.",
    icon: "Target",
    xp_reward: 200,
    category: "consistency",
    threshold: 14,
  },
  {
    id: "ach_pro_pioneer",
    slug: "pro_pioneer",
    title: "Pro Pioneer",
    description: "Unlocked StreakGram Pro exclusive supporter milestone.",
    icon: "Gem",
    xp_reward: 50,
    category: "pro",
    threshold: 1,
    pro_only: true,
  },
];

export interface CheckInXpEvaluationInput {
  userId: string;
  localDate: string;
  category: LearningCategory;
  minutesSpent: number;
  dailyGoalMinutes: number;
  existingTodayCheckIns: number;
  existingTodayMinutes: number;
  existingIdempotencyKeys: Set<string>;
  activeDaysLast7: number;
  weekKey: string;
}

export interface CheckInXpAwardItem {
  label: string;
  amount: number;
  idempotencyKey: string;
}

export function calculateCheckInXp(
  input: CheckInXpEvaluationInput
): { totalXp: number; items: CheckInXpAwardItem[] } {
  const items: CheckInXpAwardItem[] = [];
  const {
    userId,
    localDate,
    category,
    minutesSpent,
    dailyGoalMinutes,
    existingTodayCheckIns,
    existingTodayMinutes,
    existingIdempotencyKeys,
    activeDaysLast7,
    weekKey,
  } = input;

  // 1. Primary Daily Check-In (at most once per calendar day)
  const dailyKey = `daily_checkin:${userId}:${localDate}`;
  if (!existingIdempotencyKeys.has(dailyKey) && existingTodayCheckIns === 0) {
    items.push({
      label: "Daily Check-In",
      amount: XP_CONSTANTS.DAILY_CHECK_IN,
      idempotencyKey: dailyKey,
    });

    const categoryBonus = CATEGORY_BONUS_XP[category] ?? 5;
    const catKey = `category_bonus:${userId}:${localDate}`;
    if (!existingIdempotencyKeys.has(catKey)) {
      items.push({
        label: `${category} Focus Bonus`,
        amount: categoryBonus,
        idempotencyKey: catKey,
      });
    }
  } else {
    // Subsequent check-ins on the same day receive capped effort XP
    if (existingTodayCheckIns <= XP_CONSTANTS.MAX_EXTRA_CHECK_INS_PER_DAY) {
      const extraKey = `extra_checkin:${userId}:${localDate}:${existingTodayCheckIns + 1}`;
      if (!existingIdempotencyKeys.has(extraKey)) {
        items.push({
          label: "Bonus Session Effort",
          amount: XP_CONSTANTS.EXTRA_CHECK_IN_SAME_DAY,
          idempotencyKey: extraKey,
        });
      }
    }
  }

  // 2. Daily Goal Completion Bonus (once per day)
  const goalKey = `daily_goal:${userId}:${localDate}`;
  const updatedMinutesToday = existingTodayMinutes + minutesSpent;
  if (
    updatedMinutesToday >= dailyGoalMinutes &&
    !existingIdempotencyKeys.has(goalKey)
  ) {
    items.push({
      label: `Daily Goal (${dailyGoalMinutes}m) Reached`,
      amount: XP_CONSTANTS.DAILY_GOAL_BONUS,
      idempotencyKey: goalKey,
    });
  }

  // 3. Weekly 7-Day Consistency Bonus (once per ISO week)
  const weekConsistencyKey = `weekly_consistency:${userId}:${weekKey}`;
  if (activeDaysLast7 >= 7 && !existingIdempotencyKeys.has(weekConsistencyKey)) {
    items.push({
      label: "7-Day Weekly Consistency Bonus",
      amount: XP_CONSTANTS.WEEKLY_CONSISTENCY_BONUS,
      idempotencyKey: weekConsistencyKey,
    });
  }

  const totalXp = items.reduce((sum, item) => sum + item.amount, 0);
  return { totalXp, items };
}

export function getIsoWeekKey(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export function evaluateUnlockedAchievements(params: {
  profile: Profile;
  activities: DailyActivity[];
  totalCheckIns: number;
  codingMinutes: number;
  existingAchievements: UserAchievement[];
}): Achievement[] {
  const {
    profile,
    activities,
    totalCheckIns,
    codingMinutes,
    existingAchievements,
  } = params;

  const unlockedIds = new Set(existingAchievements.map((ua) => ua.achievement_id));
  const bestStreak = Math.max(profile.current_streak, profile.longest_streak);
  const activeDaysCount = activities.filter((a) => a.minutes_spent > 0).length;

  const newlyUnlocked: Achievement[] = [];

  for (const ach of ACHIEVEMENTS_CATALOG) {
    if (unlockedIds.has(ach.id)) continue;

    let qualified = false;
    switch (ach.slug) {
      case "first_checkin":
        qualified = totalCheckIns >= 1;
        break;
      case "streak_3":
        qualified = bestStreak >= 3;
        break;
      case "streak_7":
        qualified = bestStreak >= 7;
        break;
      case "streak_30":
        qualified = bestStreak >= 30;
        break;
      case "streak_100":
        qualified = bestStreak >= 100;
        break;
      case "xp_1000":
        qualified = profile.total_xp >= 1000;
        break;
      case "coding_master":
        qualified = codingMinutes >= 600;
        break;
      case "consistency_champion":
        qualified = activeDaysCount >= 14;
        break;
      case "pro_pioneer":
        qualified = profile.is_pro;
        break;
    }

    if (qualified) {
      newlyUnlocked.push(ach);
    }
  }

  return newlyUnlocked;
}
