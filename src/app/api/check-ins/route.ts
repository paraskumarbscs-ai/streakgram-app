import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAppEnvironment } from "@/lib/config/env";
import { checkInSchema } from "@/lib/validation/schemas";
import {
  addCalendarDays,
  calculateStreakOnCheckIn,
  getLocalCalendarDate,
} from "@/lib/engine/streak-engine";
import {
  calculateCheckInXp,
  evaluateUnlockedAchievements,
  getIsoWeekKey,
  XP_CONSTANTS,
} from "@/lib/engine/xp-engine";
import type {
  DailyActivity,
  LearningCategory,
  Profile,
  UserAchievement,
} from "@/lib/data/types";

export async function POST(request: Request) {
  const env = getAppEnvironment();
  if (env.mode !== "live" || !env.supabaseConfigured) {
    return NextResponse.json(
      { error: "Check-in API requires Live Production Mode." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = checkInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid check-in payload." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const admin = createSupabaseAdminClient();

    const { data: profileRow, error: profileErr } = await admin
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileErr || !profileRow) {
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }

    const profile = profileRow as Profile;
    const now = new Date();
    const nowIso = now.toISOString();
    const localDate = getLocalCalendarDate(now, profile.timezone);
    const weekKey = getIsoWeekKey(localDate);

    const [
      { data: activitiesRows },
      { data: txRows },
      { data: freezesRows },
      { data: userAchRows },
      { data: userPostsRows },
      { data: followerRows },
    ] = await Promise.all([
      admin.from("daily_activities").select("*").eq("user_id", user.id),
      admin
        .from("xp_transactions")
        .select("idempotency_key")
        .eq("user_id", user.id),
      admin
        .from("streak_freezes")
        .select("*")
        .eq("user_id", user.id)
        .is("used_for_date", null),
      admin.from("user_achievements").select("*").eq("user_id", user.id),
      admin
        .from("posts")
        .select("id, category, minutes_spent")
        .eq("user_id", user.id),
      admin
        .from("follows")
        .select("follower_id")
        .eq("following_id", user.id),
    ]);

    const activities = (activitiesRows ?? []) as DailyActivity[];
    const todayActivity = activities.find((a) => a.activity_date === localDate);
    const availableFreezes = (freezesRows ?? []) as { id: string }[];

    const streakEval = calculateStreakOnCheckIn({
      previousStreak: profile.current_streak,
      previousLongestStreak: profile.longest_streak,
      lastCheckInDate: profile.last_check_in_date,
      todayDate: localDate,
      freezesAvailable: availableFreezes.length,
    });

    const last7Set = new Set(
      Array.from({ length: 7 }, (_, i) => addCalendarDays(localDate, -i))
    );
    const activeLast7 = new Set(
      activities
        .filter((a) => last7Set.has(a.activity_date) && a.minutes_spent > 0)
        .map((a) => a.activity_date)
    );
    activeLast7.add(localDate);

    const existingKeys = new Set(
      ((txRows ?? []) as { idempotency_key: string }[]).map(
        (t) => t.idempotency_key
      )
    );

    const xpResult = calculateCheckInXp({
      userId: user.id,
      localDate,
      category: input.category,
      minutesSpent: input.minutes_spent,
      dailyGoalMinutes: profile.daily_goal_minutes,
      existingTodayCheckIns: todayActivity?.check_ins_count ?? 0,
      existingTodayMinutes: todayActivity?.minutes_spent ?? 0,
      existingIdempotencyKeys: existingKeys,
      activeDaysLast7: activeLast7.size,
      weekKey,
    });

    // Consume Streak Freezes if needed
    if (streakEval.freezesUsedCount > 0) {
      for (let i = 0; i < streakEval.frozenDates.length; i++) {
        const freezeRow = availableFreezes[i];
        const fDate = streakEval.frozenDates[i];
        if (freezeRow) {
          await admin
            .from("streak_freezes")
            .update({ used_for_date: fDate, used_at: nowIso })
            .eq("id", freezeRow.id);
        }
        await admin.from("daily_activities").upsert(
          {
            user_id: user.id,
            activity_date: fDate,
            minutes_spent: 0,
            check_ins_count: 0,
            xp_earned: 0,
            categories: [],
            freeze_used: true,
          },
          { onConflict: "user_id,activity_date" }
        );
      }

      await admin.from("notifications").insert({
        user_id: user.id,
        type: "streak_freeze",
        title: "Streak Freeze Protected Your Streak!",
        body: `Used ${streakEval.freezesUsedCount} Streak Freeze to preserve your ${streakEval.newStreak}-day streak.`,
        link_url: "/analytics",
      });
    }

    // Insert post
    const { data: insertedPost, error: postErr } = await admin
      .from("posts")
      .insert({
        user_id: user.id,
        category: input.category,
        minutes_spent: input.minutes_spent,
        description: input.description,
        image_url: input.image_url,
        code_snippet: input.code_snippet,
        github_url: input.github_url,
        resource_url: input.resource_url,
        xp_earned: xpResult.totalXp,
        is_public: true,
      })
      .select("*")
      .single();

    if (postErr || !insertedPost) {
      return NextResponse.json(
        { error: postErr?.message || "Failed to create check-in post." },
        { status: 500 }
      );
    }

    // Upsert today's daily activity
    const mergedCategories: LearningCategory[] = Array.from(
      new Set([...(todayActivity?.categories ?? []), input.category])
    );
    await admin.from("daily_activities").upsert(
      {
        user_id: user.id,
        activity_date: localDate,
        minutes_spent: (todayActivity?.minutes_spent ?? 0) + input.minutes_spent,
        check_ins_count: (todayActivity?.check_ins_count ?? 0) + 1,
        xp_earned: (todayActivity?.xp_earned ?? 0) + xpResult.totalXp,
        categories: mergedCategories,
        freeze_used: false,
        updated_at: nowIso,
      },
      { onConflict: "user_id,activity_date" }
    );

    // Insert idempotent XP transactions
    if (xpResult.items.length > 0) {
      await admin.from("xp_transactions").upsert(
        xpResult.items.map((item) => ({
          user_id: user.id,
          amount: item.amount,
          reason: item.label,
          idempotency_key: item.idempotencyKey,
          metadata: { post_id: insertedPost.id },
        })),
        { onConflict: "idempotency_key", ignoreDuplicates: true }
      );
    }

    const totalCheckIns = (userPostsRows?.length ?? 0) + 1;
    const codingMinutes =
      ((userPostsRows ?? []) as { category: string; minutes_spent: number }[])
        .filter((p) =>
          ["Coding", "Project Building", "AI/ML"].includes(p.category)
        )
        .reduce((s, p) => s + p.minutes_spent, 0) +
      (["Coding", "Project Building", "AI/ML"].includes(input.category)
        ? input.minutes_spent
        : 0);

    const remainingFreezes = Math.max(
      0,
      availableFreezes.length - streakEval.freezesUsedCount
    );

    const provisionalProfile: Profile = {
      ...profile,
      current_streak: streakEval.newStreak,
      longest_streak: streakEval.newLongestStreak,
      total_xp: profile.total_xp + xpResult.totalXp,
      weekly_xp: profile.weekly_xp + xpResult.totalXp,
      streak_freezes_available: remainingFreezes,
      last_check_in_date: localDate,
    };

    const { data: allActivitiesUpdated } = await admin
      .from("daily_activities")
      .select("*")
      .eq("user_id", user.id);

    const unlocked = evaluateUnlockedAchievements({
      profile: provisionalProfile,
      activities: (allActivitiesUpdated ?? []) as DailyActivity[],
      totalCheckIns,
      codingMinutes,
      existingAchievements: (userAchRows ?? []) as UserAchievement[],
    });

    let achievementBonusXp = 0;
    if (unlocked.length > 0) {
      const { data: achCatalogRows } = await admin
        .from("achievements")
        .select("id, slug");
      const slugToId = new Map(
        ((achCatalogRows ?? []) as { id: string; slug: string }[]).map((r) => [
          r.slug,
          r.id,
        ])
      );

      for (const ach of unlocked) {
        const dbAchId = slugToId.get(ach.slug);
        if (!dbAchId) continue;
        achievementBonusXp += ach.xp_reward;
        await admin.from("user_achievements").upsert(
          { user_id: user.id, achievement_id: dbAchId },
          { onConflict: "user_id,achievement_id", ignoreDuplicates: true }
        );
        await admin.from("xp_transactions").upsert(
          {
            user_id: user.id,
            amount: ach.xp_reward,
            reason: `Achievement Unlocked: ${ach.title}`,
            idempotency_key: `achievement:${user.id}:${ach.slug}`,
            metadata: { achievement_slug: ach.slug },
          },
          { onConflict: "idempotency_key", ignoreDuplicates: true }
        );
        await admin.from("notifications").insert({
          user_id: user.id,
          type: "achievement",
          title: `Unlocked "${ach.title}" (+${ach.xp_reward} XP)!`,
          body: ach.description,
          link_url: "/achievements",
        });
      }
    }

    // Update profile gamification totals
    const finalTotalXp = provisionalProfile.total_xp + achievementBonusXp;
    const finalWeeklyXp = provisionalProfile.weekly_xp + achievementBonusXp;

    await admin
      .from("profiles")
      .update({
        current_streak: streakEval.newStreak,
        longest_streak: streakEval.newLongestStreak,
        total_xp: finalTotalXp,
        weekly_xp: finalWeeklyXp,
        streak_freezes_available: remainingFreezes,
        last_check_in_date: localDate,
        updated_at: nowIso,
      })
      .eq("id", user.id);

    // Notify followers on streak milestone or first check-in today
    if (streakEval.isFirstCheckInToday && followerRows && followerRows.length > 0) {
      const followerNotifs = followerRows.slice(0, 25).map((f) => ({
        user_id: (f as { follower_id: string }).follower_id,
        actor_id: user.id,
        type: "leaderboard",
        title: `${profile.full_name} hit a ${streakEval.newStreak}-day streak!`,
        body: `Logged ${input.minutes_spent}m in ${input.category}.`,
        link_url: `/profile/${profile.username}`,
      }));
      await admin.from("notifications").insert(followerNotifs);
    }

    // Qualify pending referral on first check-in if not already qualified
    const { data: pendingRef } = await admin
      .from("referrals")
      .select("*")
      .eq("referred_id", user.id)
      .eq("status", "pending")
      .maybeSingle();

    if (pendingRef && pendingRef.referrer_id !== user.id) {
      const refKey = `referral:${pendingRef.id}`;
      await admin
        .from("referrals")
        .update({
          status: "qualified",
          xp_awarded: XP_CONSTANTS.REFERRAL_REWARD,
          qualified_at: nowIso,
        })
        .eq("id", pendingRef.id);

      const { error: refTxErr } = await admin.from("xp_transactions").insert({
        user_id: pendingRef.referrer_id,
        amount: XP_CONSTANTS.REFERRAL_REWARD,
        reason: `Referral Bonus (@${profile.username})`,
        idempotency_key: refKey,
        metadata: { referral_id: pendingRef.id },
      });
      if (!refTxErr) {
        const { data: refProfile } = await admin
          .from("profiles")
          .select("total_xp, weekly_xp")
          .eq("id", pendingRef.referrer_id)
          .single();
        if (refProfile) {
          await admin
            .from("profiles")
            .update({
              total_xp: refProfile.total_xp + XP_CONSTANTS.REFERRAL_REWARD,
              weekly_xp: refProfile.weekly_xp + XP_CONSTANTS.REFERRAL_REWARD,
            })
            .eq("id", pendingRef.referrer_id);
        }
        await admin.from("notifications").insert({
          user_id: pendingRef.referrer_id,
          actor_id: user.id,
          type: "referral",
          title: `+${XP_CONSTANTS.REFERRAL_REWARD} XP Referral Reward!`,
          body: `@${profile.username} completed their first check-in on StreakGram.`,
          link_url: "/profile",
        });
      }
    }

    return NextResponse.json({
      result: {
        post: {
          ...insertedPost,
          author: profile,
          reaction_counts: { fire: 0, clap: 0, boost: 0 },
          user_reactions: [],
          comments_count: 0,
        },
        xpEarned: xpResult.totalXp + achievementBonusXp,
        xpBreakdown: [
          ...xpResult.items.map((i) => ({ label: i.label, amount: i.amount })),
          ...unlocked.map((a) => ({
            label: `Badge: ${a.title}`,
            amount: a.xp_reward,
          })),
        ],
        newStreak: streakEval.newStreak,
        longestStreak: streakEval.newLongestStreak,
        freezeConsumed: streakEval.freezesUsedCount > 0,
        unlockedAchievements: unlocked,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to process check-in.",
      },
      { status: 500 }
    );
  }
}
