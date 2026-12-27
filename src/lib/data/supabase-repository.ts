"use client";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  CheckInInput,
  CheckInResult,
  Comment,
  DailyActivity,
  Follow,
  LeaderboardEntry,
  Notification,
  Post,
  Profile,
  ReactionType,
  Referral,
  Subscription,
  UserAchievement,
} from "@/lib/data/types";
import { addCalendarDays, getLocalCalendarDate } from "@/lib/engine/streak-engine";

export interface LiveSnapshot {
  currentUser: Profile | null;
  profiles: Profile[];
  posts: Post[];
  follows: Follow[];
  dailyActivities: DailyActivity[];
  userAchievements: UserAchievement[];
  notifications: Notification[];
  referrals: Referral[];
  subscription: Subscription | null;
}

export async function fetchLiveSnapshot(): Promise<LiveSnapshot> {
  const supabase = getSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    { data: profilesData },
    { data: postsData },
    { data: reactionsData },
    { data: commentsData },
    { data: followsData },
  ] = await Promise.all([
    supabase.from("profiles").select("*").order("total_xp", { ascending: false }),
    supabase
      .from("posts")
      .select("*")
      .eq("is_public", true)
      .order("created_at", { ascending: false })
      .limit(60),
    supabase.from("reactions").select("*"),
    supabase
      .from("comments")
      .select("*")
      .order("created_at", { ascending: true }),
    supabase.from("follows").select("*"),
  ]);

  const rawProfiles = (profilesData ?? []) as Profile[];
  const follows = (followsData ?? []) as Follow[];

  const profileMap = new Map<string, Profile>();
  for (const p of rawProfiles) {
    const followers_count = follows.filter((f) => f.following_id === p.id).length;
    const following_count = follows.filter((f) => f.follower_id === p.id).length;
    profileMap.set(p.id, { ...p, followers_count, following_count });
  }

  const enrichedProfiles = Array.from(profileMap.values());
  const currentUser = user ? profileMap.get(user.id) ?? null : null;

  const reactions = (reactionsData ?? []) as {
    id: string;
    post_id: string;
    user_id: string;
    type: ReactionType;
  }[];
  const comments = (commentsData ?? []) as Comment[];

  const posts: Post[] = ((postsData ?? []) as Omit<
    Post,
    "reaction_counts" | "user_reactions" | "comments_count"
  >[]).map((p) => {
    const postReactions = reactions.filter((r) => r.post_id === p.id);
    const reaction_counts: Record<ReactionType, number> = {
      fire: postReactions.filter((r) => r.type === "fire").length,
      clap: postReactions.filter((r) => r.type === "clap").length,
      boost: postReactions.filter((r) => r.type === "boost").length,
    };
    const user_reactions = user
      ? postReactions
          .filter((r) => r.user_id === user.id)
          .map((r) => r.type)
      : [];
    const postComments = comments
      .filter((c) => c.post_id === p.id)
      .map((c) => ({ ...c, author: profileMap.get(c.user_id) }));

    return {
      ...p,
      author: profileMap.get(p.user_id),
      reaction_counts,
      user_reactions,
      comments: postComments,
      comments_count: postComments.length,
    };
  });

  if (!user) {
    return {
      currentUser: null,
      profiles: enrichedProfiles,
      posts,
      follows,
      dailyActivities: [],
      userAchievements: [],
      notifications: [],
      referrals: [],
      subscription: null,
    };
  }

  const [
    { data: activitiesData },
    { data: achCatalogData },
    { data: achievementsData },
    { data: notificationsData },
    { data: referralsData },
    { data: subscriptionData },
  ] = await Promise.all([
    supabase
      .from("daily_activities")
      .select("*")
      .eq("user_id", user.id)
      .order("activity_date", { ascending: true }),
    supabase.from("achievements").select("id, slug"),
    supabase.from("user_achievements").select("*").eq("user_id", user.id),
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("referrals")
      .select("*")
      .eq("referrer_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  const dbAchIdToCanonical = new Map<string, string>();
  for (const row of (achCatalogData ?? []) as { id: string; slug: string }[]) {
    dbAchIdToCanonical.set(row.id, `ach_${row.slug}`);
  }

  const normalizedUserAchievements = ((achievementsData ?? []) as UserAchievement[]).map(
    (ua) => ({
      ...ua,
      achievement_id: dbAchIdToCanonical.get(ua.achievement_id) ?? ua.achievement_id,
    })
  );

  const notifications = ((notificationsData ?? []) as Notification[]).map((n) => ({
    ...n,
    actor: n.actor_id ? profileMap.get(n.actor_id) ?? null : null,
  }));

  const referrals = ((referralsData ?? []) as Referral[]).map((r) => ({
    ...r,
    referred_user: profileMap.get(r.referred_id),
  }));

  return {
    currentUser,
    profiles: enrichedProfiles,
    posts,
    follows,
    dailyActivities: (activitiesData ?? []) as DailyActivity[],
    userAchievements: normalizedUserAchievements,
    notifications,
    referrals,
    subscription: (subscriptionData ?? null) as Subscription | null,
  };
}

export function buildLiveLeaderboard(
  snapshot: LiveSnapshot,
  scope: "global" | "friends"
): LeaderboardEntry[] {
  const userId = snapshot.currentUser?.id ?? null;
  const followingIds = new Set(
    snapshot.follows
      .filter((f) => f.follower_id === userId)
      .map((f) => f.following_id)
  );
  if (userId) followingIds.add(userId);

  const todayUtc = getLocalCalendarDate(new Date(), "UTC");
  const last7Set = new Set(
    Array.from({ length: 7 }, (_, i) => addCalendarDays(todayUtc, -i))
  );

  const candidates =
    scope === "friends" && userId
      ? snapshot.profiles.filter((p) => followingIds.has(p.id))
      : snapshot.profiles;

  return candidates
    .map((profile) => {
      const weekActs = snapshot.dailyActivities.filter(
        (a) => a.user_id === profile.id && last7Set.has(a.activity_date)
      );
      return {
        rank: 0,
        profile,
        weekly_xp: profile.weekly_xp,
        weekly_minutes: weekActs.reduce((s, a) => s + a.minutes_spent, 0),
        weekly_active_days: weekActs.filter((a) => a.minutes_spent > 0).length,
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
}

export async function liveSubmitCheckIn(
  input: CheckInInput
): Promise<{ ok: boolean; result?: CheckInResult; error?: string }> {
  const res = await fetch("/api/check-ins", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) {
    return { ok: false, error: data.error || "Failed to submit check-in." };
  }
  return { ok: true, result: data.result };
}

export async function liveToggleReaction(
  postId: string,
  type: ReactionType
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch("/api/reactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postId, type }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { ok: false, error: data.error || "Failed to update reaction." };
  }
  return { ok: true };
}

export async function liveAddComment(
  postId: string,
  content: string
): Promise<{ ok: boolean; comment?: Comment; error?: string }> {
  const res = await fetch("/api/comments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postId, content }),
  });
  const data = await res.json();
  if (!res.ok) {
    return { ok: false, error: data.error || "Failed to post comment." };
  }
  return { ok: true, comment: data.comment };
}

export async function liveToggleFollow(
  targetUserId: string
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch("/api/follows", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ targetUserId }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { ok: false, error: data.error || "Failed to update follow." };
  }
  return { ok: true };
}

export async function liveReportPost(
  postId: string,
  reason: string
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch("/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ postId, reason }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { ok: false, error: data.error || "Failed to report post." };
  }
  return { ok: true };
}
