import type {
  AiInsightReport,
  DailyActivity,
  LearningCategory,
  Post,
  Profile,
} from "@/lib/data/types";

export function generateDeterministicAiInsights(params: {
  profile: Profile;
  activities: DailyActivity[];
  posts: Post[];
}): AiInsightReport {
  const { profile, activities, posts } = params;
  const recent7 = activities.slice(-7);
  const totalMinutes7 = recent7.reduce((sum, a) => sum + a.minutes_spent, 0);
  const activeDays7 = recent7.filter((a) => a.minutes_spent > 0).length;
  const totalXp7 = recent7.reduce((sum, a) => sum + a.xp_earned, 0);

  const categoryCounts = new Map<LearningCategory, number>();
  for (const post of posts.slice(0, 20)) {
    categoryCounts.set(
      post.category,
      (categoryCounts.get(post.category) ?? 0) + post.minutes_spent
    );
  }

  const sortedCategories = Array.from(categoryCounts.entries()).sort(
    (a, b) => b[1] - a[1]
  );
  const topCategory = sortedCategories[0]?.[0] ?? "Coding";
  const topCategoryMinutes = sortedCategories[0]?.[1] ?? totalMinutes7;
  const avgDailyMinutes =
    activeDays7 > 0 ? Math.round(totalMinutes7 / activeDays7) : 0;

  const consistencyScore = Math.min(
    100,
    Math.round(
      (activeDays7 / 7) * 65 +
        Math.min(1, profile.current_streak / 14) * 25 +
        (avgDailyMinutes >= profile.daily_goal_minutes ? 10 : 4)
    )
  );

  const weeklySummary =
    activeDays7 > 0
      ? `Over your last 7 tracked days, you completed ${totalMinutes7} minutes across ${activeDays7}/7 active days and earned ${totalXp7} XP. Your strongest momentum is in ${topCategory} (${topCategoryMinutes}m logged across recent sessions), keeping your current streak at ${profile.current_streak} days.`
      : `You're ready to ignite your weekly momentum! Log a quick ${profile.daily_goal_minutes}-minute session in ${profile.learning_interests[0] ?? "Coding"} today to start building your 7-day consistency cadence.`;

  const progressAnalysis =
    avgDailyMinutes >= profile.daily_goal_minutes
      ? `You are averaging ${avgDailyMinutes} minutes per active day, exceeding your daily goal of ${profile.daily_goal_minutes}m. Compared to sporadic marathon study blocks, your steady pacing maximizes long-term retention.`
      : `Your active-day average is ${avgDailyMinutes || 15} minutes against a ${profile.daily_goal_minutes}m daily goal. Trimming friction on busy days with a 15-minute minimum viable check-in will protect your ${profile.current_streak}-day streak.`;

  const consistencyInsight =
    consistencyScore >= 80
      ? `Elite consistency (${consistencyScore}/100): You're outperforming most weekly peers in habit regularity. Keeping a Streak Freeze ready protects against unexpected travel or exam days.`
      : consistencyScore >= 50
      ? `Solid foundation (${consistencyScore}/100): Locking in a fixed daily anchor time—like right after morning coffee or before closing VS Code—can push you past 85/100 next week.`
      : `Rebuilding phase (${consistencyScore}/100): Focus on showing up 4 consecutive days this week rather than chasing long sessions. Short 20-minute check-ins build compounding XP.`;

  const habitRecommendations = [
    `Anchor a ${profile.daily_goal_minutes}-minute ${topCategory} block at the same hour daily to reduce decision fatigue.`,
    sortedCategories.length > 1
      ? `Pair your ${topCategory} sessions with brief ${sortedCategories[1][0]} reflections twice a week for stronger cross-domain recall.`
      : `Share a code snippet or GitHub commit link on at least 2 check-ins this week to double peer feedback and accountability.`,
    `Protect your streak before midnight in your ${profile.timezone} timezone by setting an evening reminder.`,
  ];

  const improvementSuggestions = [
    posts.some((p) => Boolean(p.github_url))
      ? `Great job attaching GitHub links to check-ins—keep turning study notes into verifiable mini-projects.`
      : `Attach a GitHub repository URL or concise code snippet to your next check-in to inspire followers and build a public portfolio.`,
    profile.current_streak < 7
      ? `You are ${Math.max(1, 7 - profile.current_streak)} day(s) away from unlocking the 7-Day Streak badge (+100 XP).`
      : `Challenge yourself toward the next milestone badge while mentoring peers in the Explore feed.`,
    `Review your top learning interest (${profile.learning_interests[0] ?? "Full-Stack Engineering"}) and set one concrete micro-deliverable for tomorrow.`,
  ];

  return {
    provider: "deterministic",
    generatedAt: new Date().toISOString(),
    weeklySummary,
    progressAnalysis,
    consistencyScore,
    consistencyInsight,
    habitRecommendations,
    improvementSuggestions,
  };
}
