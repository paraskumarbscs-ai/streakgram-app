"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Check,
  Crown,
  Palette,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { useStreakGram, useTheme } from "@/lib/data/provider";
import type { AccentTheme } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const PRO_FEATURES = [
  "2 Monthly Streak Freezes (automatic missed-day protection)",
  "AI Weekly Progress Summaries & personalized habit coaching",
  "Custom Pro Profile Badge & golden avatar ring",
  "Advanced Analytics & Extended 365-day Progress History",
  "Exclusive Pro Themes (Cyber Cyan, Crimson Ember, Emerald)",
  "Exclusive Pro Pioneer Achievement (+50 XP)",
];

const FREE_FEATURES = [
  "Daily Check-Ins, Streak Counter & 30-Day Heatmap",
  "Social Feed, Reactions, Comments & Accountability Followers",
  "Weekly Global & Friends Leaderboards",
  "1 Starter Streak Freeze & Core Achievement Badges",
  "Referral Rewards (+100 XP per qualified friend)",
];

const ACCENTS: { id: AccentTheme; label: string; preview: string; pro?: boolean }[] = [
  { id: "aurora", label: "Aurora Violet", preview: "from-violet-600 to-blue-600" },
  { id: "cyber", label: "Cyber Cyan", preview: "from-cyan-500 to-indigo-600", pro: true },
  { id: "ember", label: "Crimson Ember", preview: "from-rose-500 to-amber-500", pro: true },
  { id: "emerald", label: "Emerald Mint", preview: "from-emerald-500 to-teal-500", pro: true },
];

export default function ProPage() {
  const { mode, currentUser, activateDemoPro } = useStreakGram();
  const { accent, setAccent } = useTheme();
  const [checkingOut, setCheckingOut] = useState(false);
  const [demoModalInfo, setDemoModalInfo] = useState<string | null>(null);

  const handleUpgradeClick = async () => {
    setCheckingOut(true);
    try {
      const res = await fetch("/api/pro/checkout", { method: "POST" });
      const data = await res.json();
      setCheckingOut(false);

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      // Honest handling when credentials are unavailable
      setDemoModalInfo(
        data.message ||
          "Live payment provider credentials are not configured. Demo checkout preview only — no real payment will be charged."
      );
    } catch {
      setCheckingOut(false);
      toast.error("Unable to contact checkout service.");
    }
  };

  const handleConfirmDemoCheckout = () => {
    if (mode === "demo") {
      activateDemoPro();
      toast.success(
        "Demo Checkout Preview activated! 2 Streak Freezes & Pro themes unlocked locally."
      );
    } else {
      toast.info(
        "Live payment activation is disabled until Stripe or Lemon Squeezy credentials are configured."
      );
    }
    setDemoModalInfo(null);
  };

  return (
    <AppShell hideRightSidebar>
      <div className="space-y-8 max-w-4xl mx-auto">
        {/* Hero */}
        <section className="sg-surface sg-glow relative overflow-hidden rounded-3xl p-6 sm:p-10 text-center space-y-4">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-amber-400/15 border border-amber-400/35 px-4 py-1.5 text-xs font-bold text-amber-300">
            <Crown className="h-4 w-4" /> StreakGram Pro
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Protect Your Streak.{" "}
            <span className="sg-gradient-text">Accelerate Mastery.</span>
          </h1>
          <p className="mx-auto max-w-xl text-sm text-[var(--text-secondary)]">
            Unlock monthly Streak Freezes, AI coaching insights, custom profile
            badges, and signature themes for just $4.99/month.
          </p>

          {currentUser?.is_pro && (
            <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-4 py-2 text-xs font-bold text-emerald-300">
              <Check className="h-4 w-4" />
              Pro Active ({mode === "demo" ? "Demo Preview" : "Subscribed"}) ·{" "}
              {currentUser.streak_freezes_available} Streak Freeze(s) Ready
            </div>
          )}
        </section>

        {/* Pricing Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Free Tier */}
          <div className="sg-surface rounded-2xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold">Free Learner</h2>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold">$0</span>
                  <span className="text-xs text-[var(--text-muted)]">/ forever</span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Everything you need to build a daily learning habit with peers.
                </p>
              </div>
              <ul className="space-y-2.5 text-xs text-[var(--text-secondary)]">
                {FREE_FEATURES.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-[var(--bg-elevated)] py-2.5 text-center text-xs font-semibold text-[var(--text-muted)]">
              {currentUser?.is_pro ? "Included in Pro" : "Current Plan"}
            </div>
          </div>

          {/* Pro Tier */}
          <div className="sg-surface sg-glow relative rounded-2xl p-6 flex flex-col justify-between space-y-6 border-violet-500/50 bg-gradient-to-b from-violet-600/10 to-transparent">
            <div className="absolute -top-3 right-5 rounded-full sg-gradient px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow">
              Most Popular
            </div>
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  StreakGram Pro <Crown className="h-4 w-4 text-amber-400" />
                </h2>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold">$4.99</span>
                  <span className="text-xs text-[var(--text-muted)]">/ month</span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Built for serious builders, students, and lifelong learners.
                </p>
              </div>
              <ul className="space-y-2.5 text-xs text-[var(--text-primary)]">
                {PRO_FEATURES.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Sparkles className="h-4 w-4 text-violet-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={handleUpgradeClick}
              disabled={checkingOut}
              className="w-full sg-gradient sg-glow rounded-xl py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Zap className="h-4 w-4" />
              {checkingOut
                ? "Checking provider..."
                : currentUser?.is_pro
                ? "Manage / Preview Pro"
                : "Upgrade to StreakGram Pro — $4.99/mo"}
            </button>
          </div>
        </section>

        {/* Demo Checkout Transparent Modal */}
        {demoModalInfo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
            <div className="sg-surface max-w-md w-full rounded-2xl p-6 space-y-4 border-amber-400/40">
              <div className="flex items-center gap-2.5 text-amber-300">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <h3 className="text-base font-bold">
                  Demo Checkout (No Real Charge)
                </h3>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {demoModalInfo}
              </p>
              <div className="rounded-xl bg-[var(--bg-elevated)] p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Plan</span>
                  <span className="font-semibold">StreakGram Pro Monthly</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Display Price</span>
                  <span className="font-semibold">$4.99/mo (Simulated)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Live Billing</span>
                  <span className="font-semibold text-amber-400">
                    Disabled (No Stripe/Lemon Key)
                  </span>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDemoModalInfo(null)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDemoCheckout}
                  className="rounded-xl sg-gradient px-4 py-2 text-xs font-bold text-white"
                >
                  {mode === "demo"
                    ? "Simulate Pro Activation (Demo)"
                    : "Acknowledge"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Premium Themes Preview + Streak Freeze Explainer */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="sg-surface rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Palette className="h-4 w-4 text-violet-400" />
              Premium Theme Accent Preview
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Preview StreakGram Pro accent palettes live across the entire interface.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {ACCENTS.map((item) => {
                const locked = item.pro && !currentUser?.is_pro && mode !== "demo";
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={locked}
                    onClick={() => setAccent(item.id)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition",
                      accent === item.id
                        ? "border-violet-400 bg-violet-500/15"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]",
                      locked && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <span
                      className={`h-6 w-6 rounded-lg bg-gradient-to-br ${item.preview} shrink-0`}
                    />
                    <span className="text-xs font-semibold truncate">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sg-surface rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Snowflake className="h-4 w-4 text-sky-400" />
              How Streak Freeze Works
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Life happens—exams, travel, or deployments. If you miss a calendar
              day, an available Streak Freeze automatically shields that missed
              day when you log your next check-in so your hard-earned streak never
              resets to zero.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
              <ShieldCheck className="h-4 w-4" />
              Current Inventory: {currentUser?.streak_freezes_available ?? 0} Freeze(s)
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
