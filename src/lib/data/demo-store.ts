"use client";

import { create } from "zustand";
import {
  createInitialDemoState,
  type DemoDatabaseState,
} from "@/lib/data/demo-seed";
import type {
  CheckInInput,
  CheckInResult,
  Comment,
  LeaderboardEntry,
  Notification,
  Post,
  Profile,
  ReactionType,
  Referral,
  UserAchievement,
} from "@/lib/data/types";
import {
  addCalendarDays,
  calculateStreakOnCheckIn,
  getLocalCalendarDate,
} from "@/lib/engine/streak-engine";
import {
  ACHIEVEMENTS_CATALOG,
  calculateCheckInXp,
  evaluateUnlockedAchievements,
  getIsoWeekKey,
  XP_CONSTANTS,
} from "@/lib/engine/xp-engine";
import { sanitizeUsername } from "@/lib/utils";

const STORAGE_KEY = "streakgram_demo_state_v1";

function uid(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function loadPersistedDemoState(): DemoDatabaseState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoDatabaseState;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.profiles)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function persistDemoState(state: DemoDatabaseState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export interface DemoStoreActions {
  db: DemoDatabaseState;
  hydrated: boolean;
  hydrate: () => void;
  resetDemo: () => void;
  switchDemoUser: (userId: string) => void;
  loginDemo: (emailOrUsername: string) => { ok: boolean; error?: string };
  signUpDemo: (params: {
    full_name: string;
    username: string;
    email: string;
    referral_code?: string | null;
  }) => { ok: boolean; error?: string };
  logoutDemo: () => void;
  completeOnboardingDemo: (updates: Partial<Profile>) => {
    ok: boolean;
    error?: string;
  };
  updateProfileDemo: (updates: Partial<Profile>) => {
    ok: boolean;
    error?: string;
  };
  submitCheckInDemo: (input: CheckInInput) => {
    ok: boolean;
    result?: CheckInResult;
    error?: string;
  };
  toggleReactionDemo: (postId: string, type: ReactionType) => void;
  addCommentDemo: (postId: string, content: string) => {
    ok: boolean;
    comment?: Comment;
    error?: string;
  };
  editPostDemo: (
    postId: string,
    updates: Partial<Pick<Post, "description" | "category" | "minutes_spent" | "code_snippet" | "github_url" | "resource_url">>
  ) => { ok: boolean; error?: string };
  deletePostDemo: (postId: string) => { ok: boolean; error?: string };
  reportPostDemo: (postId: string, reason: string) => void;
  toggleFollowDemo: (targetUserId: string) => void;
  markNotificationReadDemo: (id: string) => void;
  markAllNotificationsReadDemo: () => void;
  activateProDemo: () => void;
  getHydratedPosts: (tab: "explore" | "following") => Post[];
  getLeaderboardDemo: (scope: "global" | "friends") => LeaderboardEntry[];
}

function enrichProfileCounts(
  profile: Profile,
  follows: DemoDatabaseState["follows"]
): Profile {
  const followers_count = follows.filter(
    (f) => f.following_id === profile.id
  ).length;
  const following_count = follows.filter(
    (f) => f.follower_id === profile.id
  ).length;
  return {
    ...profile,
    followers_count,
    following_count,
  };
}

function qualifyReferralIfEligible(
  db: DemoDatabaseState,
  referredUserId: string
): DemoDatabaseState {
  const pendingRef = db.referrals.find(
    (r) => r.referred_id === referredUserId && r.status === "pending"
  );
  if (!pendingRef || pendingRef.referrer_id === referredUserId) return db;

  const idempotencyKey = `referral:${pendingRef.id}`;
  if (db.xpTransactions.some((t) => t.idempotency_key === idempotencyKey)) {
    return db;
  }

  const nowIso = new Date().toISOString();
  const referredUser = db.profiles.find((p) => p.id === referredUserId);

  const referrals: Referral[] = db.referrals.map((r) =>
    r.id === pendingRef.id
      ? {
          ...r,
          status: "qualified",
          xp_awarded: XP_CONSTANTS.REFERRAL_REWARD,
          qualified_at: nowIso,
        }
      : r
  );

  const profiles = db.profiles.map((p) =>
    p.id === pendingRef.referrer_id
      ? {
          ...p,
          total_xp: p.total_xp + XP_CONSTANTS.REFERRAL_REWARD,
          weekly_xp: p.weekly_xp + XP_CONSTANTS.REFERRAL_REWARD,
          updated_at: nowIso,
        }
      : p
  );

  const xpTransactions = [
    {
      id: uid("xp"),
      user_id: pendingRef.referrer_id,
      amount: XP_CONSTANTS.REFERRAL_REWARD,
      reason: `Referral Bonus (@${referredUser?.username ?? "friend"})`,
      idempotency_key: idempotencyKey,
      metadata: { referral_id: pendingRef.id },
      created_at: nowIso,
    },
    ...db.xpTransactions,
  ];

  const notifications: Notification[] = [
    {
      id: uid("notif"),
      user_id: pendingRef.referrer_id,
      actor_id: referredUserId,
      type: "referral",
      title: `+${XP_CONSTANTS.REFERRAL_REWARD} XP Referral Reward!`,
      body: `@${referredUser?.username ?? "Your friend"} completed onboarding on StreakGram.`,
      link_url: "/profile",
      is_read: false,
      created_at: nowIso,
    },
    ...db.notifications,
  ];

  return {
    ...db,
    referrals,
    profiles,
    xpTransactions,
    notifications,
  };
}

export const useDemoStore = create<DemoStoreActions>((set, get) => ({
  db: createInitialDemoState(),
  hydrated: false,

  hydrate: () => {
    const saved = loadPersistedDemoState();
    if (saved) {
      set({ db: saved, hydrated: true });
    } else {
      const fresh = createInitialDemoState();
      persistDemoState(fresh);
      set({ db: fresh, hydrated: true });
    }
  },

  resetDemo: () => {
    const fresh = createInitialDemoState();
    persistDemoState(fresh);
    set({ db: fresh });
  },

  switchDemoUser: (userId: string) => {
    const { db } = get();
    if (!db.profiles.some((p) => p.id === userId)) return;
    const next = { ...db, currentUserId: userId };
    persistDemoState(next);
    set({ db: next });
  },

  loginDemo: (emailOrUsername: string) => {
    const { db } = get();
    const cleaned = emailOrUsername.trim().toLowerCase().split("@")[0];
    const matched =
      db.profiles.find((p) => p.username.toLowerCase() === cleaned) ??
      db.profiles.find((p) =>
        p.full_name.toLowerCase().includes(cleaned)
      ) ??
      db.profiles[0];

    if (!matched) {
      return { ok: false, error: "No demo account found." };
    }
    const next = { ...db, currentUserId: matched.id };
    persistDemoState(next);
    set({ db: next });
    return { ok: true };
  },

  signUpDemo: ({ full_name, username, referral_code }) => {
    const { db } = get();
    const cleanUsername = sanitizeUsername(username);
    if (cleanUsername.length < 3) {
      return { ok: false, error: "Username must be at least 3 characters." };
    }
    if (db.profiles.some((p) => p.username.toLowerCase() === cleanUsername)) {
      return { ok: false, error: "That username is already taken." };
    }

    const referrer = referral_code
      ? db.profiles.find(
          (p) => p.username.toLowerCase() === referral_code.trim().toLowerCase()
        )
      : undefined;

    const nowIso = new Date().toISOString();
    const newId = uid("user");
    const initials = full_name
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? "S")
      .join("");
    const avatarSvg = `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="#7c3aed"/><text x="60" y="68" text-anchor="middle" fill="#fff" font-family="system-ui" font-size="42" font-weight="700">${initials || "SG"}</text></svg>`
    )}`;

    const newProfile: Profile = {
      id: newId,
      username: cleanUsername,
      full_name: full_name.trim(),
      avatar_url: avatarSvg,
      cover_url: db.profiles[0].cover_url,
      bio: "New learner building daily consistency on StreakGram.",
      location: null,
      github_url: null,
      learning_interests: ["Coding"],
      skills: ["JavaScript"],
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      daily_goal_minutes: 30,
      current_streak: 0,
      longest_streak: 0,
      total_xp: 0,
      weekly_xp: 0,
      is_pro: false,
      pro_badge: null,
      streak_freezes_available: 1,
      onboarding_completed: false,
      last_check_in_date: null,
      referred_by: referrer && referrer.id !== newId ? referrer.id : null,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const referrals = [...db.referrals];
    if (referrer && referrer.id !== newId) {
      referrals.push({
        id: uid("ref"),
        referrer_id: referrer.id,
        referred_id: newId,
        status: "pending",
        xp_awarded: 0,
        created_at: nowIso,
        qualified_at: null,
      });
    }

    const next: DemoDatabaseState = {
      ...db,
      currentUserId: newId,
      profiles: [newProfile, ...db.profiles],
      referrals,
      streakFreezes: [
        ...db.streakFreezes,
        {
          id: uid("frz"),
          user_id: newId,
          used_for_date: null,
          source: "starter",
          created_at: nowIso,
          used_at: null,
        },
      ],
    };

    persistDemoState(next);
    set({ db: next });
    return { ok: true };
  },

  logoutDemo: () => {
    const { db } = get();
    const next = { ...db, currentUserId: null };
    persistDemoState(next);
    set({ db: next });
  },

  completeOnboardingDemo: (updates) => {
    const { db } = get();
    if (!db.currentUserId) return { ok: false, error: "Not signed in." };

    if (updates.username) {
      const clean = sanitizeUsername(updates.username);
      const conflict = db.profiles.find(
        (p) => p.id !== db.currentUserId && p.username.toLowerCase() === clean
      );
      if (conflict) {
        return { ok: false, error: "Username is already taken." };
      }
      updates.username = clean;
    }

    const nowIso = new Date().toISOString();
    let next: DemoDatabaseState = {
      ...db,
      profiles: db.profiles.map((p) =>
        p.id === db.currentUserId
          ? {
              ...p,
              ...updates,
              onboarding_completed: true,
              updated_at: nowIso,
            }
          : p
      ),
    };

    next = qualifyReferralIfEligible(next, db.currentUserId);
    persistDemoState(next);
    set({ db: next });
    return { ok: true };
  },

  updateProfileDemo: (updates) => {
    const { db } = get();
    if (!db.currentUserId) return { ok: false, error: "Not signed in." };

    if (updates.username) {
      const clean = sanitizeUsername(updates.username);
      if (clean.length < 3) {
        return { ok: false, error: "Username must be at least 3 characters." };
      }
      const conflict = db.profiles.find(
        (p) => p.id !== db.currentUserId && p.username.toLowerCase() === clean
      );
      if (conflict) {
        return { ok: false, error: "That username is already taken." };
      }
      updates.username = clean;
    }

    const nowIso = new Date().toISOString();
    const next: DemoDatabaseState = {
      ...db,
      profiles: db.profiles.map((p) =>
        p.id === db.currentUserId
          ? {
              ...p,
              ...updates,
              updated_at: nowIso,
            }
          : p
      ),
    };
    persistDemoState(next);
    set({ db: next });
    return { ok: true };
  },

  submitCheckInDemo: (input) => {
    const { db } = get();
    const user = db.profiles.find((p) => p.id === db.currentUserId);
    if (!user) return { ok: false, error: "Sign in to log a daily check-in." };

    const now = new Date();
    const nowIso = now.toISOString();
    const localDate = getLocalCalendarDate(now, user.timezone);
    const weekKey = getIsoWeekKey(localDate);

    const userActivities = db.dailyActivities.filter(
      (a) => a.user_id === user.id
    );
    const todayActivity = userActivities.find(
      (a) => a.activity_date === localDate
    );

    // Count available freezes
    const availableFreezes = db.streakFreezes.filter(
      (f) => f.user_id === user.id && f.used_for_date === null
    );

    const streakEval = calculateStreakOnCheckIn({
      previousStreak: user.current_streak,
      previousLongestStreak: user.longest_streak,
      lastCheckInDate: user.last_check_in_date,
      todayDate: localDate,
      freezesAvailable: availableFreezes.length,
    });

    // Determine active days in the last 7 days (including today)
    const last7Dates = new Set<string>();
    for (let i = -6; i <= 0; i++) {
      last7Dates.add(addCalendarDays(localDate, i));
    }
    const activeLast7 = new Set<string>(
      userActivities
        .filter((a) => last7Dates.has(a.activity_date) && a.minutes_spent > 0)
        .map((a) => a.activity_date)
    );
    activeLast7.add(localDate);

    const existingKeys = new Set(
      db.xpTransactions
        .filter((t) => t.user_id === user.id)
        .map((t) => t.idempotency_key)
    );

    const xpResult = calculateCheckInXp({
      userId: user.id,
      localDate,
      category: input.category,
      minutesSpent: input.minutes_spent,
      dailyGoalMinutes: user.daily_goal_minutes,
      existingTodayCheckIns: todayActivity?.check_ins_count ?? 0,
      existingTodayMinutes: todayActivity?.minutes_spent ?? 0,
      existingIdempotencyKeys: existingKeys,
      activeDaysLast7: activeLast7.size,
      weekKey,
    });

    const newPost: Post = {
      id: uid("post"),
      user_id: user.id,
      category: input.category,
      minutes_spent: input.minutes_spent,
      description: input.description.trim(),
      image_url: input.image_url || null,
      code_snippet: input.code_snippet || null,
      github_url: input.github_url || null,
      resource_url: input.resource_url || null,
      xp_earned: xpResult.totalXp,
      is_public: true,
      created_at: nowIso,
      updated_at: nowIso,
      reaction_counts: { fire: 0, clap: 0, boost: 0 },
      user_reactions: [],
      comments_count: 0,
    };

    // Update or create daily activities (including any frozen days)
    let updatedActivities = [...db.dailyActivities];
    const updatedFreezes = [...db.streakFreezes];
    const newNotifications = [...db.notifications];

    if (streakEval.freezesUsedCount > 0) {
      let freezeIdx = 0;
      for (const fDate of streakEval.frozenDates) {
        const freezeRow = availableFreezes[freezeIdx++];
        if (freezeRow) {
          const targetIdx = updatedFreezes.findIndex((f) => f.id === freezeRow.id);
          if (targetIdx >= 0) {
            updatedFreezes[targetIdx] = {
              ...updatedFreezes[targetIdx],
              used_for_date: fDate,
              used_at: nowIso,
            };
          }
        }
        if (!updatedActivities.some((a) => a.user_id === user.id && a.activity_date === fDate)) {
          updatedActivities.push({
            id: uid("act"),
            user_id: user.id,
            activity_date: fDate,
            minutes_spent: 0,
            check_ins_count: 0,
            xp_earned: 0,
            categories: [],
            freeze_used: true,
            created_at: nowIso,
            updated_at: nowIso,
          });
        }
      }
      newNotifications.unshift({
        id: uid("notif"),
        user_id: user.id,
        actor_id: null,
        type: "streak_freeze",
        title: "Streak Freeze Protected Your Streak!",
        body: `Used ${streakEval.freezesUsedCount} Streak Freeze to bridge missed day(s) and keep your ${streakEval.newStreak}-day streak alive.`,
        link_url: "/analytics",
        is_read: false,
        created_at: nowIso,
      });
    }

    if (todayActivity) {
      updatedActivities = updatedActivities.map((a) =>
        a.id === todayActivity.id
          ? {
              ...a,
              minutes_spent: a.minutes_spent + input.minutes_spent,
              check_ins_count: a.check_ins_count + 1,
              xp_earned: a.xp_earned + xpResult.totalXp,
              categories: Array.from(new Set([...a.categories, input.category])),
              updated_at: nowIso,
            }
          : a
      );
    } else {
      updatedActivities.push({
        id: uid("act"),
        user_id: user.id,
        activity_date: localDate,
        minutes_spent: input.minutes_spent,
        check_ins_count: 1,
        xp_earned: xpResult.totalXp,
        categories: [input.category],
        freeze_used: false,
        created_at: nowIso,
        updated_at: nowIso,
      });
    }

    const newXpTransactions = [
      ...xpResult.items.map((item) => ({
        id: uid("xp"),
        user_id: user.id,
        amount: item.amount,
        reason: item.label,
        idempotency_key: item.idempotencyKey,
        metadata: { post_id: newPost.id },
        created_at: nowIso,
      })),
      ...db.xpTransactions,
    ];

    const updatedPosts = [newPost, ...db.posts];
    const totalCheckInsForUser = updatedPosts.filter((p) => p.user_id === user.id).length;
    const codingMinutesForUser = updatedPosts
      .filter(
        (p) =>
          p.user_id === user.id &&
          (p.category === "Coding" ||
            p.category === "Project Building" ||
            p.category === "AI/ML")
      )
      .reduce((sum, p) => sum + p.minutes_spent, 0);

    const remainingFreezes = updatedFreezes.filter(
      (f) => f.user_id === user.id && f.used_for_date === null
    ).length;

    const provisionalProfile: Profile = {
      ...user,
      current_streak: streakEval.newStreak,
      longest_streak: streakEval.newLongestStreak,
      total_xp: user.total_xp + xpResult.totalXp,
      weekly_xp: user.weekly_xp + xpResult.totalXp,
      streak_freezes_available: remainingFreezes,
      last_check_in_date: localDate,
      updated_at: nowIso,
    };

    const existingUserAchievements = db.userAchievements.filter(
      (ua) => ua.user_id === user.id
    );
    const unlockedAchievements = evaluateUnlockedAchievements({
      profile: provisionalProfile,
      activities: updatedActivities.filter((a) => a.user_id === user.id),
      totalCheckIns: totalCheckInsForUser,
      codingMinutes: codingMinutesForUser,
      existingAchievements: existingUserAchievements,
    });

    let achievementBonusXp = 0;
    const newUserAchievements: UserAchievement[] = [...db.userAchievements];
    for (const ach of unlockedAchievements) {
      achievementBonusXp += ach.xp_reward;
      newUserAchievements.push({
        id: uid("ua"),
        user_id: user.id,
        achievement_id: ach.id,
        unlocked_at: nowIso,
      });
      newXpTransactions.unshift({
        id: uid("xp"),
        user_id: user.id,
        amount: ach.xp_reward,
        reason: `Achievement Unlocked: ${ach.title}`,
        idempotency_key: `achievement:${user.id}:${ach.slug}`,
        metadata: { achievement_id: ach.id },
        created_at: nowIso,
      });
      newNotifications.unshift({
        id: uid("notif"),
        user_id: user.id,
        actor_id: null,
        type: "achievement",
        title: `Unlocked "${ach.title}" (+${ach.xp_reward} XP)!`,
        body: ach.description,
        link_url: "/achievements",
        is_read: false,
        created_at: nowIso,
      });
    }

    const finalProfile: Profile = {
      ...provisionalProfile,
      total_xp: provisionalProfile.total_xp + achievementBonusXp,
      weekly_xp: provisionalProfile.weekly_xp + achievementBonusXp,
    };

    const breakdown = [
      ...xpResult.items.map((i) => ({ label: i.label, amount: i.amount })),
      ...unlockedAchievements.map((a) => ({
        label: `Badge: ${a.title}`,
        amount: a.xp_reward,
      })),
    ];

    let nextState: DemoDatabaseState = {
      ...db,
      profiles: db.profiles.map((p) => (p.id === user.id ? finalProfile : p)),
      posts: updatedPosts,
      dailyActivities: updatedActivities,
      xpTransactions: newXpTransactions,
      userAchievements: newUserAchievements,
      notifications: newNotifications,
      streakFreezes: updatedFreezes,
    };

    nextState = qualifyReferralIfEligible(nextState, user.id);

    persistDemoState(nextState);
    set({ db: nextState });

    return {
      ok: true,
      result: {
        post: { ...newPost, author: enrichProfileCounts(finalProfile, nextState.follows) },
        xpEarned: xpResult.totalXp + achievementBonusXp,
        xpBreakdown: breakdown,
        newStreak: finalProfile.current_streak,
        longestStreak: finalProfile.longest_streak,
        freezeConsumed: streakEval.freezesUsedCount > 0,
        unlockedAchievements,
      },
    };
  },

  toggleReactionDemo: (postId, type) => {
    const { db } = get();
    const userId = db.currentUserId;
    if (!userId) return;

    const existing = db.reactions.find(
      (r) => r.post_id === postId && r.user_id === userId && r.type === type
    );
    const nowIso = new Date().toISOString();

    let reactions = db.reactions;
    const notifications = [...db.notifications];
    const post = db.posts.find((p) => p.id === postId);

    if (existing) {
      reactions = db.reactions.filter((r) => r.id !== existing.id);
    } else {
      reactions = [
        ...db.reactions,
        {
          id: uid("rx"),
          post_id: postId,
          user_id: userId,
          type,
          created_at: nowIso,
        },
      ];
      if (post && post.user_id !== userId) {
        const actor = db.profiles.find((p) => p.id === userId);
        const emojiMap: Record<ReactionType, string> = {
          fire: "🔥",
          clap: "👏",
          boost: "🚀",
        };
        notifications.unshift({
          id: uid("notif"),
          user_id: post.user_id,
          actor_id: userId,
          type: "reaction",
          title: `${actor?.full_name ?? "Someone"} reacted ${emojiMap[type]}`,
          body: `Liked your ${post.category} progress update.`,
          link_url: "/feed",
          is_read: false,
          created_at: nowIso,
        });
      }
    }

    const posts = db.posts.map((p) => {
      if (p.id !== postId) return p;
      const delta = existing ? -1 : 1;
      const nextCount = Math.max(0, (p.reaction_counts[type] ?? 0) + delta);
      return {
        ...p,
        reaction_counts: {
          ...p.reaction_counts,
          [type]: nextCount,
        },
      };
    });

    const next = { ...db, reactions, posts, notifications };
    persistDemoState(next);
    set({ db: next });
  },

  addCommentDemo: (postId, content) => {
    const { db } = get();
    const userId = db.currentUserId;
    if (!userId) return { ok: false, error: "Sign in to comment." };
    const trimmed = content.trim();
    if (!trimmed) return { ok: false, error: "Comment cannot be empty." };

    const nowIso = new Date().toISOString();
    const newComment: Comment = {
      id: uid("cmt"),
      post_id: postId,
      user_id: userId,
      content: trimmed,
      created_at: nowIso,
    };

    const post = db.posts.find((p) => p.id === postId);
    const actor = db.profiles.find((p) => p.id === userId);
    const notifications = [...db.notifications];
    if (post && post.user_id !== userId) {
      notifications.unshift({
        id: uid("notif"),
        user_id: post.user_id,
        actor_id: userId,
        type: "comment",
        title: `${actor?.full_name ?? "Someone"} commented on your check-in`,
        body: `"${trimmed.slice(0, 100)}"`,
        link_url: "/feed",
        is_read: false,
        created_at: nowIso,
      });
    }

    const next: DemoDatabaseState = {
      ...db,
      comments: [...db.comments, newComment],
      posts: db.posts.map((p) =>
        p.id === postId ? { ...p, comments_count: p.comments_count + 1 } : p
      ),
      notifications,
    };
    persistDemoState(next);
    set({ db: next });
    return { ok: true, comment: { ...newComment, author: actor } };
  },

  editPostDemo: (postId, updates) => {
    const { db } = get();
    const userId = db.currentUserId;
    const post = db.posts.find((p) => p.id === postId);
    if (!post || post.user_id !== userId) {
      return { ok: false, error: "You can edit only your own posts." };
    }
    const next: DemoDatabaseState = {
      ...db,
      posts: db.posts.map((p) =>
        p.id === postId
          ? { ...p, ...updates, updated_at: new Date().toISOString() }
          : p
      ),
    };
    persistDemoState(next);
    set({ db: next });
    return { ok: true };
  },

  deletePostDemo: (postId) => {
    const { db } = get();
    const userId = db.currentUserId;
    const post = db.posts.find((p) => p.id === postId);
    if (!post || post.user_id !== userId) {
      return { ok: false, error: "You can delete only your own posts." };
    }
    const next: DemoDatabaseState = {
      ...db,
      posts: db.posts.filter((p) => p.id !== postId),
      comments: db.comments.filter((c) => c.post_id !== postId),
      reactions: db.reactions.filter((r) => r.post_id !== postId),
    };
    persistDemoState(next);
    set({ db: next });
    return { ok: true };
  },

  reportPostDemo: (postId, reason) => {
    const { db } = get();
    if (!db.currentUserId) return;
    const next: DemoDatabaseState = {
      ...db,
      reports: [
        ...db.reports,
        {
          id: uid("rep"),
          post_id: postId,
          reporter_id: db.currentUserId,
          reason: reason.trim(),
          created_at: new Date().toISOString(),
        },
      ],
    };
    persistDemoState(next);
    set({ db: next });
  },

  toggleFollowDemo: (targetUserId) => {
    const { db } = get();
    const userId = db.currentUserId;
    if (!userId || userId === targetUserId) return;

    const existing = db.follows.find(
      (f) => f.follower_id === userId && f.following_id === targetUserId
    );
    const nowIso = new Date().toISOString();
    const actor = db.profiles.find((p) => p.id === userId);
    const notifications = [...db.notifications];

    let follows = db.follows;
    if (existing) {
      follows = db.follows.filter((f) => f.id !== existing.id);
    } else {
      follows = [
        ...db.follows,
        {
          id: uid("fol"),
          follower_id: userId,
          following_id: targetUserId,
          created_at: nowIso,
        },
      ];
      notifications.unshift({
        id: uid("notif"),
        user_id: targetUserId,
        actor_id: userId,
        type: "follow",
        title: `${actor?.full_name ?? "Someone"} started following you`,
        body: "View their profile and follow back to track daily streaks together.",
        link_url: `/profile/${actor?.username ?? ""}`,
        is_read: false,
        created_at: nowIso,
      });
    }

    const next = { ...db, follows, notifications };
    persistDemoState(next);
    set({ db: next });
  },

  markNotificationReadDemo: (id) => {
    const { db } = get();
    const next: DemoDatabaseState = {
      ...db,
      notifications: db.notifications.map((n) =>
        n.id === id ? { ...n, is_read: true } : n
      ),
    };
    persistDemoState(next);
    set({ db: next });
  },

  markAllNotificationsReadDemo: () => {
    const { db } = get();
    if (!db.currentUserId) return;
    const next: DemoDatabaseState = {
      ...db,
      notifications: db.notifications.map((n) =>
        n.user_id === db.currentUserId ? { ...n, is_read: true } : n
      ),
    };
    persistDemoState(next);
    set({ db: next });
  },

  activateProDemo: () => {
    const { db } = get();
    const userId = db.currentUserId;
    if (!userId) return;

    const nowIso = new Date().toISOString();
    const periodEnd = new Date(Date.now() + 30 * 86_400_000).toISOString();

    const newFreezes = [
      ...db.streakFreezes,
      {
        id: uid("frz"),
        user_id: userId,
        used_for_date: null,
        source: "pro_monthly" as const,
        created_at: nowIso,
        used_at: null,
      },
      {
        id: uid("frz"),
        user_id: userId,
        used_for_date: null,
        source: "pro_monthly" as const,
        created_at: nowIso,
        used_at: null,
      },
    ];

    const availableCount = newFreezes.filter(
      (f) => f.user_id === userId && f.used_for_date === null
    ).length;

    const proAch = ACHIEVEMENTS_CATALOG.find((a) => a.slug === "pro_pioneer");
    const hasProAch = db.userAchievements.some(
      (ua) => ua.user_id === userId && ua.achievement_id === proAch?.id
    );

    const userAchievements =
      proAch && !hasProAch
        ? [
            ...db.userAchievements,
            {
              id: uid("ua"),
              user_id: userId,
              achievement_id: proAch.id,
              unlocked_at: nowIso,
            },
          ]
        : db.userAchievements;

    const next: DemoDatabaseState = {
      ...db,
      profiles: db.profiles.map((p) =>
        p.id === userId
          ? {
              ...p,
              is_pro: true,
              pro_badge: p.pro_badge || "Pro Builder",
              streak_freezes_available: availableCount,
              total_xp: p.total_xp + (!hasProAch && proAch ? proAch.xp_reward : 0),
              updated_at: nowIso,
            }
          : p
      ),
      subscriptions: [
        ...db.subscriptions.filter((s) => s.user_id !== userId),
        {
          id: uid("sub"),
          user_id: userId,
          plan: "pro_monthly",
          status: "demo",
          provider: "demo",
          provider_customer_id: null,
          provider_subscription_id: null,
          current_period_end: periodEnd,
          created_at: nowIso,
          updated_at: nowIso,
        },
      ],
      streakFreezes: newFreezes,
      userAchievements,
      notifications: [
        {
          id: uid("notif"),
          user_id: userId,
          actor_id: null,
          type: "achievement",
          title: "StreakGram Pro (Demo) Activated",
          body: "2 Streak Freezes added + Pro themes & advanced analytics unlocked (simulated demo checkout).",
          link_url: "/pro",
          is_read: false,
          created_at: nowIso,
        },
        ...db.notifications,
      ],
    };

    persistDemoState(next);
    set({ db: next });
  },

  getHydratedPosts: (tab) => {
    const { db } = get();
    const userId = db.currentUserId;
    const followingIds = new Set(
      db.follows.filter((f) => f.follower_id === userId).map((f) => f.following_id)
    );
    if (userId) followingIds.add(userId);

    const profileMap = new Map(
      db.profiles.map((p) => [p.id, enrichProfileCounts(p, db.follows)])
    );

    const filtered =
      tab === "following"
        ? db.posts.filter((p) => followingIds.has(p.user_id))
        : db.posts.filter((p) => p.is_public);

    return filtered
      .slice()
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .map((post) => {
        const userReactions = userId
          ? db.reactions
              .filter((r) => r.post_id === post.id && r.user_id === userId)
              .map((r) => r.type)
          : [];
        const postComments = db.comments
          .filter((c) => c.post_id === post.id)
          .sort(
            (a, b) =>
              new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          )
          .map((c) => ({
            ...c,
            author: profileMap.get(c.user_id),
          }));

        return {
          ...post,
          author: profileMap.get(post.user_id),
          user_reactions: userReactions,
          comments: postComments,
          comments_count: postComments.length,
        };
      });
  },

  getLeaderboardDemo: (scope) => {
    const { db } = get();
    const userId = db.currentUserId;
    const followingIds = new Set(
      db.follows.filter((f) => f.follower_id === userId).map((f) => f.following_id)
    );
    if (userId) followingIds.add(userId);

    const todayUtc = getLocalCalendarDate(new Date(), "UTC");
    const last7Set = new Set(
      Array.from({ length: 7 }, (_, i) => addCalendarDays(todayUtc, -i))
    );

    const candidates =
      scope === "friends"
        ? db.profiles.filter((p) => followingIds.has(p.id))
        : db.profiles;

    const entries: LeaderboardEntry[] = candidates
      .map((profile) => {
        const weekActs = db.dailyActivities.filter(
          (a) => a.user_id === profile.id && last7Set.has(a.activity_date)
        );
        const weekly_minutes = weekActs.reduce((s, a) => s + a.minutes_spent, 0);
        const weekly_active_days = weekActs.filter(
          (a) => a.minutes_spent > 0
        ).length;
        return {
          rank: 0,
          profile: enrichProfileCounts(profile, db.follows),
          weekly_xp: profile.weekly_xp,
          weekly_minutes,
          weekly_active_days,
          current_streak: profile.current_streak,
        };
      })
      .sort((a, b) => {
        if (b.weekly_xp !== a.weekly_xp) return b.weekly_xp - a.weekly_xp;
        if (b.current_streak !== a.current_streak)
          return b.current_streak - a.current_streak;
        return b.weekly_minutes - a.weekly_minutes;
      })
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

    return entries;
  },
}));
