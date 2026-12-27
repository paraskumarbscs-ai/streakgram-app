"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Flame,
  Plus,
  Snowflake,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ContributionHeatmap } from "@/components/streak/ContributionHeatmap";
import { PostCard } from "@/components/feed/PostCard";
import { useStreakGram } from "@/lib/data/provider";
import { getLocalCalendarDate } from "@/lib/engine/streak-engine";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const { currentUser, dailyActivities, getFeedPosts, loading } = useStreakGram();
  const [feedTab, setFeedTab] = useState<"following" | "explore">("following");

  const todayKey = useMemo(
    () => getLocalCalendarDate(new Date(), currentUser?.timezone || "UTC"),
    [currentUser?.timezone]
  );

  const todayActivity = useMemo(
    () => dailyActivities.find((a) => a.activity_date === todayKey),
    [dailyActivities, todayKey]
  );

  const todayMinutes = todayActivity?.minutes_spent ?? 0;
  const dailyGoal = currentUser?.daily_goal_minutes ?? 30;
  const goalPct = Math.min(100, Math.round((todayMinutes / dailyGoal) * 100));
  const checkedInToday = (todayActivity?.check_ins_count ?? 0) > 0;

  const previewPosts = useMemo(
    () => getFeedPosts(currentUser ? feedTab : "explore").slice(0, 5),
    [getFeedPosts, feedTab, currentUser]
  );

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Hero / Dashboard Header */}
        {loading ? (
          <div className="h-56 rounded-2xl bg-[var(--bg-surface)] animate-pulse" />
        ) : currentUser ? (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="sg-surface sg-glow relative overflow-hidden rounded-2xl p-5 sm:p-6"
          >
            <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-violet-600/20 blur-3xl pointer-events-none" />
            <div className="absolute -left-10 -bottom-14 h-40 w-40 rounded-full bg-blue-600/15 blur-3xl pointer-events-none" />

            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
                  {checkedInToday ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Today&apos;s streak secured</span>
                    </>
                  ) : (
                    <>
                      <Flame className="h-3.5 w-3.5 text-orange-400 fill-orange-400" />
                      <span>Check in today to extend your streak!</span>
                    </>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Welcome back,{" "}
                  <span className="sg-gradient-text">
                    {currentUser.full_name.split(" ")[0]}
                  </span>
                </h1>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                  Build Consistency. Share Progress. Grow Together.
                </p>
              </div>

              <Link
                href="/check-in"
                className="inline-flex items-center gap-2 rounded-2xl sg-gradient px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-95"
              >
                <Plus className="h-4 w-4" />
                {checkedInToday ? "Log Bonus Session" : "Daily Check-In"}
              </Link>
            </div>

            {/* 4 Key Gamification Stat Cards */}
            <div className="relative mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-[var(--bg-elevated)]/90 border border-[var(--border-subtle)] p-3.5">
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>Current Streak</span>
                  <Flame className="h-3.5 w-3.5 text-orange-400 fill-orange-400" />
                </div>
                <div className="mt-1 text-2xl font-extrabold text-orange-400">
                  {currentUser.current_streak}d
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Best: {currentUser.longest_streak}d
                </div>
              </div>

              <div className="rounded-xl bg-[var(--bg-elevated)]/90 border border-[var(--border-subtle)] p-3.5">
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>Total XP</span>
                  <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                </div>
                <div className="mt-1 text-2xl font-extrabold text-violet-400">
                  {currentUser.total_xp.toLocaleString()}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  +{currentUser.weekly_xp} this week
                </div>
              </div>

              <div className="rounded-xl bg-[var(--bg-elevated)]/90 border border-[var(--border-subtle)] p-3.5">
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>Daily Goal</span>
                  <Target className="h-3.5 w-3.5 text-blue-400" />
                </div>
                <div className="mt-1 text-2xl font-extrabold text-blue-400">
                  {goalPct}%
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {todayMinutes}/{dailyGoal} min today
                </div>
              </div>

              <div className="rounded-xl bg-[var(--bg-elevated)]/90 border border-[var(--border-subtle)] p-3.5">
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>Streak Freezes</span>
                  <Snowflake className="h-3.5 w-3.5 text-sky-400" />
                </div>
                <div className="mt-1 text-2xl font-extrabold text-sky-400">
                  {currentUser.streak_freezes_available}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {currentUser.is_pro ? "Pro Refills Active" : "Starter Shield"}
                </div>
              </div>
            </div>

            {/* Daily goal progress bar */}
            <div className="relative mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Today&apos;s Focus Goal Progress
                </span>
                <span className="font-mono text-xs text-[var(--text-primary)]">
                  {todayMinutes} / {dailyGoal} min
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full sg-gradient transition-all duration-500"
                  style={{ width: `${goalPct}%` }}
                />
              </div>
            </div>
          </motion.section>
        ) : (
          <section className="sg-surface sg-glow rounded-2xl p-6 sm:p-8 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl sg-gradient text-white shadow-xl">
              <Flame className="h-8 w-8 fill-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Build Consistency. Share Progress.{" "}
              <span className="sg-gradient-text">Grow Together.</span>
            </h1>
            <p className="mx-auto max-w-xl text-sm text-[var(--text-secondary)]">
              Track daily coding & study streaks, share verifiable progress with
              peers, climb weekly XP leaderboards, and unlock achievements.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/signup"
                className="rounded-xl sg-gradient px-5 py-2.5 text-sm font-bold text-white shadow-lg"
              >
                Start Free Streak
              </Link>
              <Link
                href="/login"
                className="rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold"
              >
                Sign In
              </Link>
            </div>
          </section>
        )}

        {/* Quick Action Strip */}
        {currentUser && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Link
              href="/analytics"
              className="sg-surface rounded-2xl p-3.5 flex items-center justify-between hover:border-[var(--border-strong)] transition"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                  <BarChart3 className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="text-xs font-bold">AI Insights</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Weekly report
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" />
            </Link>

            <Link
              href="/leaderboard"
              className="sg-surface rounded-2xl p-3.5 flex items-center justify-between hover:border-[var(--border-strong)] transition"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                  <Trophy className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="text-xs font-bold">Leaderboard</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Weekly podium
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" />
            </Link>

            <Link
              href="/pro"
              className="col-span-2 sm:col-span-1 sg-surface rounded-2xl p-3.5 flex items-center justify-between hover:border-amber-400/40 transition"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
                  <Sparkles className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="text-xs font-bold">StreakGram Pro</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Freezes & AI Coach
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" />
            </Link>
          </div>
        )}

        {/* 30-day contribution heatmap */}
        {currentUser && (
          <ContributionHeatmap
            activities={dailyActivities}
            timezone={currentUser.timezone}
          />
        )}

        {/* Feed Preview Section */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-1">
              {currentUser && (
                <button
                  type="button"
                  onClick={() => setFeedTab("following")}
                  className={cn(
                    "rounded-lg px-4 py-1.5 text-xs font-bold transition",
                    feedTab === "following"
                      ? "sg-gradient text-white shadow"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  Following
                </button>
              )}
              <button
                type="button"
                onClick={() => setFeedTab("explore")}
                className={cn(
                  "rounded-lg px-4 py-1.5 text-xs font-bold transition",
                  !currentUser || feedTab === "explore"
                    ? "sg-gradient text-white shadow"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                Explore
              </button>
            </div>

            <Link
              href="/feed"
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-400 hover:underline"
            >
              Open Full Feed <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-40 rounded-2xl bg-[var(--bg-surface)] animate-pulse"
                />
              ))}
            </div>
          ) : previewPosts.length === 0 ? (
            <div className="sg-surface rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-[var(--text-secondary)]">
                Follow learners in Explore or publish your own check-in to fill your Following feed.
              </p>
              <Link
                href="/explore"
                className="inline-flex items-center gap-1.5 rounded-xl sg-gradient px-4 py-2 text-xs font-bold text-white"
              >
                Discover Learners
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {previewPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
