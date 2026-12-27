"use client";

import React, { useMemo } from "react";
import {
  Award,
  CheckCircle2,
  Code2,
  Crown,
  Flame,
  Gem,
  Lock,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useStreakGram } from "@/lib/data/provider";
import { ACHIEVEMENTS_CATALOG } from "@/lib/engine/xp-engine";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Sparkles,
  Flame,
  Zap,
  Trophy,
  Crown,
  Award,
  Code2,
  Target,
  Gem,
};

export default function AchievementsPage() {
  const { currentUser, posts, dailyActivities, userAchievements } =
    useStreakGram();

  const unlockedMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const ua of userAchievements) {
      map.set(ua.achievement_id, ua.unlocked_at);
    }
    return map;
  }, [userAchievements]);

  const userPosts = useMemo(
    () => posts.filter((p) => p.user_id === currentUser?.id),
    [posts, currentUser?.id]
  );

  const codingMinutes = useMemo(
    () =>
      userPosts
        .filter((p) =>
          ["Coding", "Project Building", "AI/ML"].includes(p.category)
        )
        .reduce((s, p) => s + p.minutes_spent, 0),
    [userPosts]
  );

  const activeDays = useMemo(
    () => dailyActivities.filter((a) => a.minutes_spent > 0).length,
    [dailyActivities]
  );

  const getProgress = (slug: string, threshold: number) => {
    if (!currentUser) return 0;
    const bestStreak = Math.max(
      currentUser.current_streak,
      currentUser.longest_streak
    );
    switch (slug) {
      case "first_checkin":
        return Math.min(1, userPosts.length > 0 || currentUser.total_xp > 0 ? 1 : 0);
      case "streak_3":
      case "streak_7":
      case "streak_30":
      case "streak_100":
        return Math.min(threshold, bestStreak);
      case "xp_1000":
        return Math.min(threshold, currentUser.total_xp);
      case "coding_master":
        return Math.min(threshold, codingMinutes);
      case "consistency_champion":
        return Math.min(threshold, activeDays);
      case "pro_pioneer":
        return currentUser.is_pro ? 1 : 0;
      default:
        return 0;
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <Award className="h-6 w-6 text-amber-400" />
              Achievements & Badges
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Unlock milestone badges as your daily streaks and total XP grow.
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold">
            Unlocked:{" "}
            <span className="text-violet-400">
              {unlockedMap.size} / {ACHIEVEMENTS_CATALOG.length}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {ACHIEVEMENTS_CATALOG.map((ach) => {
            const unlockedAt = unlockedMap.get(ach.id);
            const isUnlocked = Boolean(unlockedAt);
            const Icon = ICON_MAP[ach.icon] || Award;
            const currentVal = getProgress(ach.slug, ach.threshold);
            const pct = Math.min(
              100,
              Math.round((currentVal / ach.threshold) * 100)
            );

            return (
              <div
                key={ach.id}
                className={cn(
                  "sg-surface rounded-2xl p-5 space-y-3 transition",
                  isUnlocked
                    ? "border-violet-500/45 bg-gradient-to-br from-violet-500/10 to-transparent"
                    : "opacity-85"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-2xl",
                        isUnlocked
                          ? "sg-gradient text-white shadow-md"
                          : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-bold">{ach.title}</h2>
                        {ach.pro_only && (
                          <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                            PRO
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {ach.description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[var(--text-muted)] font-mono">
                      {currentVal} / {ach.threshold}
                    </span>
                    <span className="font-bold text-amber-400">
                      +{ach.xp_reward} XP
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        isUnlocked ? "sg-gradient" : "bg-slate-500/50"
                      )}
                      style={{ width: `${isUnlocked ? 100 : pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1">
                  {isUnlocked ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Unlocked{" "}
                      {unlockedAt
                        ? new Date(unlockedAt).toLocaleDateString()
                        : ""}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                      <Lock className="h-3 w-3" /> In progress ({pct}%)
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
