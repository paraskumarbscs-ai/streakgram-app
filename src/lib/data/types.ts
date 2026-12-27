export type LearningCategory =
  | "Coding"
  | "Study"
  | "Reading"
  | "Project Building"
  | "AI/ML"
  | "Other";

export const LEARNING_CATEGORIES: LearningCategory[] = [
  "Coding",
  "Study",
  "Reading",
  "Project Building",
  "AI/ML",
  "Other",
];

export type ReactionType = "fire" | "clap" | "boost";
export type ThemeMode = "dark" | "light";
export type AccentTheme = "aurora" | "cyber" | "ember" | "emerald";

export interface Profile {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string;
  cover_url: string;
  bio: string;
  location: string | null;
  github_url: string | null;
  learning_interests: string[];
  skills: string[];
  timezone: string;
  daily_goal_minutes: number;
  current_streak: number;
  longest_streak: number;
  total_xp: number;
  weekly_xp: number;
  is_pro: boolean;
  pro_badge: string | null;
  streak_freezes_available: number;
  onboarding_completed: boolean;
  last_check_in_date: string | null; // YYYY-MM-DD in user's timezone
  referred_by: string | null;
  created_at: string;
  updated_at: string;
  followers_count?: number;
  following_count?: number;
}

export interface Post {
  id: string;
  user_id: string;
  category: LearningCategory;
  minutes_spent: number;
  description: string;
  image_url: string | null;
  code_snippet: string | null;
  github_url: string | null;
  resource_url: string | null;
  xp_earned: number;
  is_public: boolean;
  created_at: string;
  updated_at: string;
  author?: Profile;
  reaction_counts: Record<ReactionType, number>;
  user_reactions: ReactionType[];
  comments_count: number;
  comments?: Comment[];
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  author?: Profile;
}

export interface Reaction {
  id: string;
  post_id: string;
  user_id: string;
  type: ReactionType;
  created_at: string;
}

export interface Follow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface DailyActivity {
  id: string;
  user_id: string;
  activity_date: string; // YYYY-MM-DD in user's timezone
  minutes_spent: number;
  check_ins_count: number;
  xp_earned: number;
  categories: LearningCategory[];
  freeze_used: boolean;
  created_at: string;
  updated_at: string;
}

export interface XpTransaction {
  id: string;
  user_id: string;
  amount: number;
  reason: string;
  idempotency_key: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Achievement {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  xp_reward: number;
  category: "streak" | "xp" | "coding" | "consistency" | "pro";
  threshold: number;
  pro_only?: boolean;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
  achievement?: Achievement;
}

export type NotificationType =
  | "follow"
  | "reaction"
  | "comment"
  | "leaderboard"
  | "achievement"
  | "streak_freeze"
  | "referral";

export interface Notification {
  id: string;
  user_id: string;
  actor_id: string | null;
  type: NotificationType;
  title: string;
  body: string;
  link_url: string | null;
  is_read: boolean;
  created_at: string;
  actor?: Profile | null;
}

export interface Referral {
  id: string;
  referrer_id: string;
  referred_id: string;
  status: "pending" | "qualified";
  xp_awarded: number;
  created_at: string;
  qualified_at: string | null;
  referred_user?: Profile;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan: "free" | "pro_monthly";
  status: "active" | "canceled" | "demo";
  provider: "demo" | "stripe" | "lemonsqueezy";
  provider_customer_id: string | null;
  provider_subscription_id: string | null;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}

export interface StreakFreeze {
  id: string;
  user_id: string;
  used_for_date: string | null; // null if unused/available, YYYY-MM-DD when consumed
  source: "starter" | "pro_monthly" | "milestone";
  created_at: string;
  used_at: string | null;
}

export interface PostReport {
  id: string;
  post_id: string;
  reporter_id: string;
  reason: string;
  created_at: string;
}

export interface CheckInInput {
  category: LearningCategory;
  minutes_spent: number;
  description: string;
  image_url?: string | null;
  code_snippet?: string | null;
  github_url?: string | null;
  resource_url?: string | null;
}

export interface CheckInResult {
  post: Post;
  xpEarned: number;
  xpBreakdown: { label: string; amount: number }[];
  newStreak: number;
  longestStreak: number;
  freezeConsumed: boolean;
  unlockedAchievements: Achievement[];
}

export interface LeaderboardEntry {
  rank: number;
  profile: Profile;
  weekly_xp: number;
  weekly_minutes: number;
  weekly_active_days: number;
  current_streak: number;
}

export interface AiInsightReport {
  provider: "openai" | "gemini" | "deterministic";
  generatedAt: string;
  weeklySummary: string;
  progressAnalysis: string;
  consistencyScore: number;
  consistencyInsight: string;
  habitRecommendations: string[];
  improvementSuggestions: string[];
}
