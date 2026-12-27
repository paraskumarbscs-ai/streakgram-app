"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Crown, Flame, Medal, Sparkles, Trophy } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { useStreakGram } from "@/lib/data/provider";
import { cn, formatMinutes } from "@/lib/utils";

export default function LeaderboardPage() {
  const { currentUser, getLeaderboard } = useStreakGram();
  const [scope, setScope] = useState<"global" | "friends">("global");

  const entries = useMemo(() => getLeaderboard(scope), [getLeaderboard, scope]);
  const topThree = entries.slice(0, 3);
  const myEntry = currentUser
    ? entries.find((e) => e.profile.id === currentUser.id)
    : null;

  // Arrange podium order: [#2, #1, #3] for visual podium height
  const podiumOrder = [topThree[1], topThree[0], topThree[2]].filter(Boolean);

  return (
    <AppShell hideRightSidebar>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <Trophy className="h-6 w-6 text-amber-400" />
              Weekly Leaderboard
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Ranked by Weekly XP, Current Streak, and Active Learning Time.
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-1">
            <button
              type="button"
              onClick={() => setScope("global")}
              className={cn(
                "rounded-lg px-4 py-1.5 text-xs font-bold transition",
                scope === "global"
                  ? "sg-gradient text-white shadow"
                  : "text-[var(--text-secondary)]"
              )}
            >
              Global
            </button>
            <button
              type="button"
              onClick={() => setScope("friends")}
              className={cn(
                "rounded-lg px-4 py-1.5 text-xs font-bold transition",
                scope === "friends"
                  ? "sg-gradient text-white shadow"
                  : "text-[var(--text-secondary)]"
              )}
            >
              Friends
            </button>
          </div>
        </div>

        {/* User's Current Rank Banner */}
        {myEntry && (
          <div className="sg-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 border-violet-500/35 bg-violet-500/[0.06]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl sg-gradient text-sm font-extrabold text-white">
                #{myEntry.rank}
              </div>
              <div>
                <div className="text-sm font-bold">
                  Your {scope === "global" ? "Global" : "Friends"} Rank
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {myEntry.weekly_xp} Weekly XP · {myEntry.current_streak}d streak ·{" "}
                  {myEntry.weekly_active_days}/7 active days
                </div>
              </div>
            </div>
            <Link
              href="/check-in"
              className="rounded-xl sg-gradient px-4 py-2 text-xs font-bold text-white"
            >
              Boost Rank (+XP)
            </Link>
          </div>
        )}

        {/* Top 3 Podium */}
        {podiumOrder.length > 0 && (
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end pt-2">
            {podiumOrder.map((entry) => {
              const isFirst = entry.rank === 1;
              const isSecond = entry.rank === 2;
              return (
                <Link
                  key={entry.profile.id}
                  href={`/profile/${entry.profile.username}`}
                  className={cn(
                    "sg-surface rounded-2xl p-5 text-center space-y-3 transition hover:border-[var(--border-strong)]",
                    isFirst &&
                      "order-1 sm:order-2 border-amber-400/50 bg-gradient-to-b from-amber-500/15 to-transparent sg-glow sm:pb-7",
                    isSecond && "order-2 sm:order-1 border-slate-300/30",
                    entry.rank === 3 && "order-3 sm:order-3 border-orange-400/30"
                  )}
                >
                  <div className="flex justify-center">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold",
                        isFirst
                          ? "bg-amber-400 text-slate-950"
                          : isSecond
                          ? "bg-slate-300 text-slate-950"
                          : "bg-orange-400 text-slate-950"
                      )}
                    >
                      {isFirst ? (
                        <Crown className="h-3.5 w-3.5" />
                      ) : (
                        <Medal className="h-3.5 w-3.5" />
                      )}
                      #{entry.rank}
                    </span>
                  </div>

                  <div className="flex justify-center">
                    <Avatar
                      src={entry.profile.avatar_url}
                      name={entry.profile.full_name}
                      size="lg"
                      isPro={entry.profile.is_pro}
                    />
                  </div>

                  <div>
                    <div className="text-sm font-extrabold truncate">
                      {entry.profile.full_name}
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      @{entry.profile.username}
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-3 text-xs pt-1">
                    <span className="font-extrabold text-violet-400 inline-flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5" />
                      {entry.weekly_xp} XP
                    </span>
                    <span className="font-bold text-orange-400 inline-flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5 fill-orange-400" />
                      {entry.current_streak}d
                    </span>
                  </div>
                </Link>
              );
            })}
          </section>
        )}

        {/* Full Standings Table */}
        <section className="sg-surface overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Learner</th>
                  <th className="px-4 py-3">Streak</th>
                  <th className="px-4 py-3 hidden sm:table-cell">Weekly Days</th>
                  <th className="px-4 py-3 hidden md:table-cell">Weekly Time</th>
                  <th className="px-4 py-3 text-right">Weekly XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {entries.map((entry) => {
                  const isMe = currentUser?.id === entry.profile.id;
                  return (
                    <tr
                      key={entry.profile.id}
                      className={cn(
                        "transition hover:bg-[var(--bg-elevated)]/60",
                        isMe && "bg-violet-500/[0.08]"
                      )}
                    >
                      <td className="px-4 py-3 font-extrabold text-[var(--text-secondary)]">
                        #{entry.rank}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/profile/${entry.profile.username}`}
                          className="flex items-center gap-2.5"
                        >
                          <Avatar
                            src={entry.profile.avatar_url}
                            name={entry.profile.full_name}
                            size="sm"
                            isPro={entry.profile.is_pro}
                          />
                          <div>
                            <div className="font-bold text-xs sm:text-sm hover:underline">
                              {entry.profile.full_name}{" "}
                              {isMe && (
                                <span className="ml-1 rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] text-violet-300">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              @{entry.profile.username}
                            </div>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 font-bold text-orange-400">
                          <Flame className="h-3.5 w-3.5 fill-orange-400" />
                          {entry.current_streak}d
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell text-[var(--text-secondary)]">
                        {entry.weekly_active_days}/7 days
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-[var(--text-secondary)]">
                        {formatMinutes(entry.weekly_minutes)}
                      </td>
                      <td className="px-4 py-3 text-right font-extrabold text-violet-400">
                        {entry.weekly_xp} XP
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
