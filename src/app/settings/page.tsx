"use client";

import React, { useState } from "react";
import {
  Download,
  Globe,
  Moon,
  Palette,
  RotateCcw,
  Settings as SettingsIcon,
  Sun,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { ReferralCard } from "@/components/referral/ReferralCard";
import { useStreakGram, useTheme } from "@/lib/data/provider";
import type { AccentTheme } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const ACCENTS: { id: AccentTheme; label: string }[] = [
  { id: "aurora", label: "Aurora Violet" },
  { id: "cyber", label: "Cyber Cyan" },
  { id: "ember", label: "Crimson Ember" },
  { id: "emerald", label: "Emerald Mint" },
];

export default function SettingsPage() {
  const {
    mode,
    currentUser,
    dailyActivities,
    updateProfile,
    resetDemoData,
  } = useStreakGram();
  const { theme, setTheme, accent, setAccent } = useTheme();

  const [timezoneDraft, setTimezoneDraft] = useState<string | null>(null);
  const [dailyGoalDraft, setDailyGoalDraft] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const timezone = timezoneDraft ?? currentUser?.timezone ?? "UTC";
  const dailyGoal = dailyGoalDraft ?? currentUser?.daily_goal_minutes ?? 30;

  const handleSavePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setSaving(true);
    const res = await updateProfile({
      timezone,
      daily_goal_minutes: dailyGoal,
    });
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error || "Could not save preferences.");
      return;
    }
    toast.success("Learning preferences saved!");
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      mode,
      profile: currentUser,
      dailyActivities,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `streakgram-export-${currentUser?.username || "data"}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Progress history exported as JSON.");
  };

  return (
    <AppShell hideRightSidebar>
      <div className="space-y-6 max-w-3xl mx-auto">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <SettingsIcon className="h-6 w-6 text-violet-400" />
            Account & Preferences
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Configure theme, timezone streak boundaries, daily goals, and referrals.
          </p>
        </div>

        {/* Appearance */}
        <section className="sg-surface rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Palette className="h-4 w-4 text-violet-400" />
            Appearance & Theme
          </h2>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition",
                theme === "dark"
                  ? "border-violet-500 bg-violet-600/20 text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
              )}
            >
              <Moon className="h-4 w-4 text-violet-400" /> Dark Mode
            </button>
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition",
                theme === "light"
                  ? "border-violet-500 bg-violet-600/15 text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
              )}
            >
              <Sun className="h-4 w-4 text-amber-400" /> Light Mode
            </button>
          </div>

          <div className="space-y-2 pt-2">
            <div className="text-xs font-semibold text-[var(--text-secondary)]">
              Accent Palette
            </div>
            <div className="flex flex-wrap gap-2">
              {ACCENTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAccent(item.id)}
                  className={cn(
                    "rounded-xl px-3.5 py-2 text-xs font-semibold border transition",
                    accent === item.id
                      ? "border-violet-400 bg-violet-500/20"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Timezone & Daily Goal */}
        {currentUser && (
          <form
            onSubmit={handleSavePrefs}
            className="sg-surface rounded-2xl p-5 space-y-4"
          >
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Globe className="h-4 w-4 text-blue-400" />
              Streak Timezone & Daily Goal
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  IANA Timezone
                </label>
                <input
                  type="text"
                  value={timezone}
                  onChange={(e) => setTimezoneDraft(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  Daily Focus Goal (minutes)
                </label>
                <input
                  type="number"
                  min={10}
                  max={480}
                  value={dailyGoal}
                  onChange={(e) => setDailyGoalDraft(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl sg-gradient px-5 py-2.5 text-xs font-bold text-white"
            >
              {saving ? "Saving..." : "Save Streak Preferences"}
            </button>
          </form>
        )}

        {/* Referrals */}
        {currentUser && <ReferralCard />}

        {/* Data & Mode Management */}
        <section className="sg-surface rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold">Data & Environment</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Active Mode:{" "}
            <strong className="uppercase">{mode}</strong>
            {mode === "demo"
              ? " (Changes persist locally in browser storage)"
              : " (Connected to Supabase PostgreSQL)"}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold"
            >
              <Download className="h-4 w-4" /> Export Activity JSON
            </button>

            {mode === "demo" && (
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  toast.success("Demo Mode data reset to fresh seed state.");
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 px-4 py-2 text-xs font-semibold text-amber-300"
              >
                <RotateCcw className="h-4 w-4" /> Reset Demo Database
              </button>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
