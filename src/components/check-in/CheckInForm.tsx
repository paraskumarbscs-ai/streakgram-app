"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import {
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  Code2,
  Flame,
  Image as ImageIcon,
  Layers,
  Link as LinkIcon,
  Rocket,
  Sparkles,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import {
  LEARNING_CATEGORIES,
  type CheckInResult,
  type LearningCategory,
} from "@/lib/data/types";
import { useStreakGram } from "@/lib/data/provider";
import { CATEGORY_BONUS_XP, XP_CONSTANTS } from "@/lib/engine/xp-engine";
import { checkInSchema } from "@/lib/validation/schemas";
import { getLocalCalendarDate } from "@/lib/engine/streak-engine";
import { cn } from "@/lib/utils";
import { GitHubIcon } from "@/components/ui/GitHubIcon";

const CATEGORY_META: Record<
  LearningCategory,
  { icon: React.ComponentType<{ className?: string }>; hint: string }
> = {
  Coding: { icon: Code2, hint: "Algorithms, LeetCode, scripts" },
  "Project Building": { icon: Rocket, hint: "Apps, PRs, deployments" },
  "AI/ML": { icon: Brain, hint: "PyTorch, RAG, model evals" },
  Study: { icon: Layers, hint: "Courses, lectures, notes" },
  Reading: { icon: BookOpen, hint: "Tech books, docs, papers" },
  Other: { icon: Sparkles, hint: "Workshops, reviews, design" },
};

const DURATION_PRESETS = [15, 30, 45, 60, 90, 120];

export function CheckInForm({
  onSuccessRedirect,
}: {
  onSuccessRedirect?: string;
}) {
  const router = useRouter();
  const { currentUser, dailyActivities, submitCheckIn } = useStreakGram();

  const [category, setCategory] = useState<LearningCategory>("Coding");
  const [minutesSpent, setMinutesSpent] = useState<number>(45);
  const [description, setDescription] = useState("");
  const [showOptional, setShowOptional] = useState(false);
  const [codeSnippet, setCodeSnippet] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CheckInResult | null>(null);

  const todayKey = useMemo(
    () => getLocalCalendarDate(new Date(), currentUser?.timezone || "UTC"),
    [currentUser?.timezone]
  );

  const todayActivity = useMemo(
    () => dailyActivities.find((a) => a.activity_date === todayKey),
    [dailyActivities, todayKey]
  );

  const estimatedXp = useMemo(() => {
    const isFirstToday = (todayActivity?.check_ins_count ?? 0) === 0;
    const base = isFirstToday
      ? XP_CONSTANTS.DAILY_CHECK_IN + (CATEGORY_BONUS_XP[category] ?? 5)
      : XP_CONSTANTS.EXTRA_CHECK_IN_SAME_DAY;
    const goalMinutes = currentUser?.daily_goal_minutes ?? 30;
    const alreadyMetGoal = (todayActivity?.minutes_spent ?? 0) >= goalMinutes;
    const willMeetGoal =
      !alreadyMetGoal &&
      (todayActivity?.minutes_spent ?? 0) + minutesSpent >= goalMinutes;
    return base + (willMeetGoal ? XP_CONSTANTS.DAILY_GOAL_BONUS : 0);
  }, [todayActivity, category, minutesSpent, currentUser?.daily_goal_minutes]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error("Please sign in to submit a check-in.");
      router.push("/login");
      return;
    }

    const parsed = checkInSchema.safeParse({
      category,
      minutes_spent: minutesSpent,
      description,
      image_url: imageUrl || null,
      code_snippet: codeSnippet || null,
      github_url: githubUrl || null,
      resource_url: resourceUrl || null,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Check your check-in fields.");
      return;
    }

    setSubmitting(true);
    const res = await submitCheckIn(parsed.data);
    setSubmitting(false);

    if (!res.ok || !res.result) {
      toast.error(res.error || "Failed to log check-in.");
      return;
    }

    setResult(res.result);
    setDescription("");
    setCodeSnippet("");
    setGithubUrl("");
    setResourceUrl("");
    setImageUrl("");

    try {
      confetti({
        particleCount: 95,
        spread: 75,
        origin: { y: 0.65 },
      });
    } catch {
      // Ignore canvas-confetti errors in headless environments
    }

    toast.success(
      `Check-in logged! +${res.result.xpEarned} XP · ${res.result.newStreak}-day streak 🔥`
    );

    if (onSuccessRedirect) {
      setTimeout(() => router.push(onSuccessRedirect), 1500);
    }
  };

  if (result) {
    return (
      <div className="sg-surface sg-glow rounded-2xl p-6 text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 text-slate-950 shadow-lg">
          <Flame className="h-9 w-9 fill-slate-950" />
        </div>
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> Check-In Published
          </span>
          <h2 className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
            {result.newStreak}-Day Streak Active!
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {result.freezeConsumed
              ? "A Streak Freeze bridged a missed day so your momentum stayed alive!"
              : "Your consistency graph, XP balance, and weekly leaderboard rank are updated."}
          </p>
        </div>

        <div className="mx-auto max-w-md rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 text-left space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            <span>XP Earned</span>
            <span className="text-violet-400">+{result.xpEarned} XP</span>
          </div>
          {result.xpBreakdown.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between text-xs text-[var(--text-secondary)]"
            >
              <span>{item.label}</span>
              <span className="font-semibold text-[var(--text-primary)]">
                +{item.amount} XP
              </span>
            </div>
          ))}
        </div>

        {result.unlockedAchievements.length > 0 && (
          <div className="mx-auto max-w-md rounded-xl bg-amber-500/10 border border-amber-400/30 p-4 space-y-2">
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-amber-300">
              <Trophy className="h-4 w-4" /> New Achievement Unlocked!
            </div>
            {result.unlockedAchievements.map((ach) => (
              <p key={ach.id} className="text-xs text-amber-200">
                <strong>{ach.title}</strong> — {ach.description}
              </p>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setResult(null)}
            className="rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition"
          >
            Log Another Session
          </button>
          <button
            type="button"
            onClick={() => router.push("/feed")}
            className="sg-gradient rounded-xl px-5 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:opacity-95"
          >
            View in Social Feed
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="sg-surface rounded-2xl p-5 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Daily Learning Check-In
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Share what you built, solved, or studied today to protect your streak.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 border border-violet-500/30 px-3 py-1 text-xs font-semibold text-violet-300">
          <Sparkles className="h-3.5 w-3.5" /> Est. +{estimatedXp} XP
        </div>
      </div>

      {/* Category selection */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Learning Category
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {LEARNING_CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat];
            const Icon = meta.icon;
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "flex items-start gap-2.5 rounded-xl border p-3 text-left transition",
                  active
                    ? "bg-violet-600/20 border-violet-500 text-[var(--text-primary)] shadow-sm"
                    : "bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 mt-0.5 shrink-0",
                    active ? "text-violet-400" : "text-[var(--text-muted)]"
                  )}
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{cat}</div>
                  <div className="text-[10px] text-[var(--text-muted)] truncate">
                    {meta.hint}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Time spent */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="minutes-input"
            className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
          >
            Time Spent
          </label>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-400">
            <Clock className="h-3.5 w-3.5" /> {minutesSpent} minutes
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {DURATION_PRESETS.map((mins) => (
            <button
              key={mins}
              type="button"
              onClick={() => setMinutesSpent(mins)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                minutesSpent === mins
                  ? "bg-blue-600 text-white"
                  : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
              )}
            >
              {mins}m
            </button>
          ))}
          <input
            id="minutes-input"
            type="number"
            min={1}
            max={720}
            value={minutesSpent}
            onChange={(e) => setMinutesSpent(Math.max(1, Number(e.target.value)))}
            aria-label="Custom minutes spent"
            className="w-24 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="checkin-description"
            className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
          >
            What did you accomplish?
          </label>
          <span
            className={cn(
              "text-xs font-mono",
              description.length > 260 ? "text-amber-400" : "text-[var(--text-muted)]"
            )}
          >
            {description.length}/280
          </span>
        </div>
        <textarea
          id="checkin-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={280}
          rows={3}
          required
          placeholder="e.g., Built PostgreSQL Row Level Security policies and wrote unit tests for timezone-aware streak calculations."
          className="w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
      </div>

      {/* Optional attachments toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowOptional((prev) => !prev)}
          className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition"
        >
          {showOptional
            ? "− Hide optional code snippet & links"
            : "+ Add code snippet, GitHub repo, image, or resource URL"}
        </button>

        {showOptional && (
          <div className="mt-3 space-y-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4">
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                <Code2 className="h-3.5 w-3.5 text-violet-400" /> Code Snippet (optional)
              </label>
              <textarea
                value={codeSnippet}
                onChange={(e) => setCodeSnippet(e.target.value)}
                rows={3}
                placeholder="Paste a concise snippet or key takeaway..."
                className="w-full rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                  <GitHubIcon className="h-3.5 w-3.5" /> GitHub Repo URL
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/user/repo"
                  className="w-full rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>

              <div className="space-y-1">
                <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                  <LinkIcon className="h-3.5 w-3.5 text-blue-400" /> Resource URL
                </label>
                <input
                  type="url"
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  placeholder="https://docs.example.com/guide"
                  className="w-full rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                <ImageIcon className="h-3.5 w-3.5 text-emerald-400" /> Screenshot / Image URL
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting || description.trim().length < 3}
        className="w-full sg-gradient sg-glow rounded-xl py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-95 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        <Flame className="h-4 w-4 fill-white" />
        {submitting ? "Logging Check-In..." : "Complete Daily Check-In"}
      </button>
    </form>
  );
}
