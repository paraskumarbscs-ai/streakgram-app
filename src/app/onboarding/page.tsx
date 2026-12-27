"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Clock, Flame, Globe, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useStreakGram } from "@/lib/data/provider";
import type { Profile } from "@/lib/data/types";
import { cn, sanitizeUsername } from "@/lib/utils";

const INTEREST_OPTIONS = [
  "AI/ML",
  "Full-Stack Web",
  "Python",
  "Java",
  "TypeScript",
  "Competitive Programming",
  "System Design",
  "Cloud & DevOps",
  "Mobile Apps",
  "Cybersecurity",
];

const SKILL_OPTIONS = [
  "Python",
  "TypeScript",
  "JavaScript",
  "Java",
  "C++",
  "React",
  "Next.js",
  "PyTorch",
  "SQL",
  "Docker",
  "Rust",
  "Go",
];

function OnboardingForm({ initialUser }: { initialUser: Profile | null }) {
  const router = useRouter();
  const { completeOnboarding } = useStreakGram();

  const [fullName, setFullName] = useState(initialUser?.full_name ?? "");
  const [username, setUsername] = useState(initialUser?.username ?? "");
  const [bio, setBio] = useState(initialUser?.bio ?? "");
  const [timezone, setTimezone] = useState(() =>
    typeof window !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone ||
        initialUser?.timezone ||
        "UTC"
      : initialUser?.timezone || "UTC"
  );
  const [dailyGoal, setDailyGoal] = useState(
    initialUser?.daily_goal_minutes ?? 30
  );
  const [interests, setInterests] = useState<string[]>(
    initialUser?.learning_interests?.length
      ? initialUser.learning_interests
      : ["AI/ML", "Full-Stack Web"]
  );
  const [skills, setSkills] = useState<string[]>(
    initialUser?.skills?.length ? initialUser.skills : ["TypeScript", "Python"]
  );
  const [githubUrl, setGithubUrl] = useState(initialUser?.github_url ?? "");
  const [saving, setSaving] = useState(false);

  const toggleItem = (
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    item: string
  ) => {
    setList((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = sanitizeUsername(username);
    if (cleanUser.length < 3) {
      toast.error("Username must be at least 3 characters.");
      return;
    }

    setSaving(true);
    const res = await completeOnboarding({
      full_name: fullName.trim() || "StreakGram Learner",
      username: cleanUser,
      bio: bio.trim() || "Building daily learning habits on StreakGram.",
      timezone,
      daily_goal_minutes: dailyGoal,
      learning_interests: interests,
      skills,
      github_url: githubUrl.trim() || null,
    });
    setSaving(false);

    if (!res.ok) {
      toast.error(res.error || "Could not complete onboarding.");
      return;
    }

    toast.success("Welcome to StreakGram! Ready for your first check-in 🔥");
    router.push("/check-in");
  };

  return (
    <form onSubmit={handleFinish} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-[var(--text-secondary)]">
            Full Name
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Alex Rivera"
            className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[var(--text-secondary)]">
            Unique Username
          </label>
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(sanitizeUsername(e.target.value))}
            placeholder="alex_dev"
            className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2.5 text-sm font-mono"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-[var(--text-secondary)]">
          Short Learning Bio
        </label>
        <input
          type="text"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={220}
          placeholder="CS student learning TypeScript, PyTorch, and system design."
          className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2.5 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl bg-[var(--bg-elevated)] p-4 space-y-2">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
            <Clock className="h-3.5 w-3.5 text-blue-400" />
            Daily Goal ({dailyGoal} min/day)
          </label>
          <div className="flex gap-2">
            {[15, 30, 45, 60, 90].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setDailyGoal(m)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-semibold",
                  dailyGoal === m
                    ? "bg-violet-600 text-white"
                    : "bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                )}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-[var(--bg-elevated)] p-4 space-y-2">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
            <Globe className="h-3.5 w-3.5 text-emerald-400" />
            Detected Timezone
          </label>
          <input
            type="text"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs font-mono"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Learning Interests
        </label>
        <div className="mt-2 flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((item) => {
            const selected = interests.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem(setInterests, item)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition",
                  selected
                    ? "bg-violet-600 text-white"
                    : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                )}
              >
                {selected && <Check className="h-3 w-3" />}
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Skills & Languages
        </label>
        <div className="mt-2 flex flex-wrap gap-2">
          {SKILL_OPTIONS.map((item) => {
            const selected = skills.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem(setSkills, item)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition",
                  selected
                    ? "bg-blue-600 text-white"
                    : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                )}
              >
                {selected && <Check className="h-3 w-3" />}
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-[var(--text-secondary)]">
          GitHub Profile URL (optional)
        </label>
        <input
          type="url"
          value={githubUrl}
          onChange={(e) => setGithubUrl(e.target.value)}
          placeholder="https://github.com/yourusername"
          className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2.5 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full sg-gradient sg-glow rounded-xl py-3 text-sm font-bold text-white shadow-lg flex items-center justify-center gap-2 hover:opacity-95 transition"
      >
        <Sparkles className="h-4 w-4" />
        {saving ? "Saving setup..." : "Launch StreakGram Dashboard"}
      </button>
    </form>
  );
}

export default function OnboardingPage() {
  const { currentUser } = useStreakGram();

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-4 flex items-center justify-center">
      <div className="w-full max-w-2xl sg-surface rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl sg-gradient text-white shadow-lg">
            <Flame className="h-6 w-6 fill-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">Personalize Your Streak</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Set your timezone, daily learning goal, and interests to match with peers.
            </p>
          </div>
        </div>

        <OnboardingForm
          key={currentUser?.id ?? "guest"}
          initialUser={currentUser}
        />
      </div>
    </div>
  );
}
