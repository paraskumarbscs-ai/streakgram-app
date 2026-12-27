"use client";

import React from "react";
import { Flame, ShieldCheck, Snowflake, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { CheckInForm } from "@/components/check-in/CheckInForm";
import { useStreakGram } from "@/lib/data/provider";

export default function CheckInPage() {
  const { currentUser } = useStreakGram();

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <Flame className="h-6 w-6 text-orange-400 fill-orange-400" />
              Daily Progress Check-In
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Log your learning session to maintain your streak, earn XP, and inspire followers.
            </p>
          </div>
          {currentUser && (
            <div className="inline-flex items-center gap-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3.5 py-2 text-xs">
              <span className="font-bold text-orange-400">
                🔥 {currentUser.current_streak}d
              </span>
              <span className="text-[var(--text-muted)]">·</span>
              <span className="text-sky-400 font-semibold inline-flex items-center gap-1">
                <Snowflake className="h-3.5 w-3.5" />
                {currentUser.streak_freezes_available} freeze(s)
              </span>
            </div>
          )}
        </div>

        <CheckInForm />

        <div className="sg-surface rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-violet-400">
              <Sparkles className="h-4 w-4" /> Balanced XP Rules
            </div>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Earn +20 XP once per calendar day, +10 to +15 category bonus, and +15 XP when hitting your daily minute goal.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-sky-400">
              <Snowflake className="h-4 w-4" /> Streak Freeze Shield
            </div>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Missed yesterday? Available Streak Freezes automatically bridge gaps without breaking your active streak.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-emerald-400">
              <ShieldCheck className="h-4 w-4" /> Timezone-Accurate
            </div>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Timestamps store in UTC while calendar days calculate in your selected timezone ({currentUser?.timezone || "UTC"}).
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
