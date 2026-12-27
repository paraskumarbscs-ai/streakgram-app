"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  Bot,
  Clock,
  Flame,
  Lightbulb,
  RefreshCw,
  Sparkles,
  Target,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ContributionHeatmap } from "@/components/streak/ContributionHeatmap";
import { useStreakGram } from "@/lib/data/provider";
import { generateDeterministicAiInsights } from "@/lib/ai/insights-engine";
import { addCalendarDays, getLocalCalendarDate } from "@/lib/engine/streak-engine";
import type { AiInsightReport } from "@/lib/data/types";

const PIE_COLORS = [
  "#8b5cf6",
  "#3b82f6",
  "#ec4899",
  "#10b981",
  "#f59e0b",
  "#64748b",
];

const emptySubscribe = () => () => {};

export default function AnalyticsPage() {
  const { currentUser, posts, dailyActivities } = useStreakGram();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [customAiReport, setCustomAiReport] = useState<AiInsightReport | null>(
    null
  );
  const [loadingAi, setLoadingAi] = useState(false);

  const userPosts = useMemo(
    () => posts.filter((p) => p.user_id === currentUser?.id),
    [posts, currentUser?.id]
  );

  const weeklyChartData = useMemo(() => {
    const tz = currentUser?.timezone || "UTC";
    const today = getLocalCalendarDate(new Date(), tz);
    const byDate = new Map(dailyActivities.map((a) => [a.activity_date, a]));

    return Array.from({ length: 14 }, (_, idx) => {
      const dateKey = addCalendarDays(today, idx - 13);
      const act = byDate.get(dateKey);
      return {
        day: dateKey.slice(5),
        minutes: act?.minutes_spent ?? 0,
        xp: act?.xp_earned ?? 0,
      };
    });
  }, [dailyActivities, currentUser?.timezone]);

  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of userPosts) {
      map.set(p.category, (map.get(p.category) ?? 0) + p.minutes_spent);
    }
    if (map.size === 0) {
      return [
        { name: "Coding", value: 120 },
        { name: "Project Building", value: 90 },
        { name: "AI/ML", value: 60 },
      ];
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [userPosts]);

  const totalMinutes30 = useMemo(
    () => dailyActivities.reduce((s, a) => s + a.minutes_spent, 0),
    [dailyActivities]
  );

  const defaultAiReport = useMemo(() => {
    if (!currentUser) return null;
    return generateDeterministicAiInsights({
      profile: currentUser,
      activities: dailyActivities,
      posts: userPosts,
    });
  }, [currentUser, dailyActivities, userPosts]);

  const aiReport = customAiReport ?? defaultAiReport;

  const loadAiInsights = async () => {
    if (!currentUser) return;
    setLoadingAi(true);
    try {
      const res = await fetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: currentUser,
          activities: dailyActivities,
          posts: userPosts,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.report) {
          setCustomAiReport(data.report);
          setLoadingAi(false);
          return;
        }
      }
    } catch {
      // Fallback below
    }
    setCustomAiReport(
      generateDeterministicAiInsights({
        profile: currentUser,
        activities: dailyActivities,
        posts: userPosts,
      })
    );
    setLoadingAi(false);
  };

  return (
    <AppShell hideRightSidebar>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-blue-400" />
              Progress Analytics & AI Coach
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Visualize your 14-day focus trend, category mix, and personalized AI habit insights.
            </p>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="sg-surface rounded-2xl p-4">
            <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 text-orange-400" /> Active Streak
            </div>
            <div className="mt-1 text-2xl font-extrabold text-orange-400">
              {currentUser?.current_streak ?? 0} days
            </div>
          </div>
          <div className="sg-surface rounded-2xl p-4">
            <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-blue-400" /> Tracked Focus
            </div>
            <div className="mt-1 text-2xl font-extrabold text-blue-400">
              {totalMinutes30}m
            </div>
          </div>
          <div className="sg-surface rounded-2xl p-4">
            <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-violet-400" /> Total XP
            </div>
            <div className="mt-1 text-2xl font-extrabold text-violet-400">
              {(currentUser?.total_xp ?? 0).toLocaleString()}
            </div>
          </div>
          <div className="sg-surface rounded-2xl p-4">
            <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
              <Target className="h-3.5 w-3.5 text-emerald-400" /> Consistency
            </div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-400">
              {aiReport?.consistencyScore ?? 78}/100
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 sg-surface rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-bold">14-Day Learning Minutes & XP</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Daily logged minutes across your last two weeks
              </p>
            </div>
            <div className="h-64 w-full">
              {mounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyChartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(148,163,184,0.12)"
                    />
                    <XAxis
                      dataKey="day"
                      tick={{ fill: "#94a3b8", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#94a3b8", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#11131e",
                        border: "1px solid rgba(255,255,255,0.12)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "#f8fafc",
                      }}
                    />
                    <Bar
                      dataKey="minutes"
                      name="Minutes"
                      fill="#8b5cf6"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="sg-surface rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-bold">Time by Category</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Distribution of logged study domains
              </p>
            </div>
            <div className="h-48 w-full">
              {mounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={72}
                      paddingAngle={3}
                    >
                      {categoryData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#11131e",
                        border: "1px solid rgba(255,255,255,0.12)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "#f8fafc",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="space-y-1.5">
              {categoryData.map((item, idx) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: PIE_COLORS[idx % PIE_COLORS.length],
                      }}
                    />
                    {item.name}
                  </span>
                  <span className="font-mono font-semibold">{item.value}m</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 30-Day Heatmap */}
        <ContributionHeatmap
          activities={dailyActivities}
          timezone={currentUser?.timezone || "UTC"}
        />

        {/* AI Learning Assistant */}
        {aiReport && (
          <section className="sg-surface sg-glow rounded-2xl p-5 sm:p-6 space-y-5 border-violet-500/35">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl sg-gradient text-white">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold">
                    AI Learning Assistant
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Engine: {aiReport.provider === "deterministic" ? "Deterministic Analytics Coach" : aiReport.provider.toUpperCase()}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={loadAiInsights}
                disabled={loadingAi}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold transition"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loadingAi ? "animate-spin" : ""}`}
                />
                Refresh AI Summary
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[var(--bg-elevated)] p-4 space-y-1.5">
                <div className="text-xs font-bold text-violet-400">
                  Weekly Learning Summary
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {aiReport.weeklySummary}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] p-4 space-y-1.5">
                <div className="text-xs font-bold text-blue-400">
                  Progress Analysis
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {aiReport.progressAnalysis}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] p-4 space-y-1.5">
                <div className="text-xs font-bold text-emerald-400">
                  Consistency Insights
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {aiReport.consistencyInsight}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[var(--bg-elevated)] p-4 space-y-2">
                <div className="text-xs font-bold flex items-center gap-1.5 text-amber-300">
                  <Lightbulb className="h-4 w-4" /> Learning Habit Recommendations
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc list-inside">
                  {aiReport.habitRecommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] p-4 space-y-2">
                <div className="text-xs font-bold flex items-center gap-1.5 text-violet-300">
                  <Sparkles className="h-4 w-4" /> Personalized Improvement Suggestions
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc list-inside">
                  {aiReport.improvementSuggestions.map((sug, i) => (
                    <li key={i}>{sug}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
