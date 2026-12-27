"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import { Check, Copy, Gift, Share2, Users } from "lucide-react";
import { toast } from "sonner";
import { useStreakGram } from "@/lib/data/provider";
import { Avatar } from "@/components/ui/Avatar";

const emptySubscribe = () => () => {};

export function ReferralCard({ compact = false }: { compact?: boolean }) {
  const { currentUser, referrals } = useStreakGram();
  const [copied, setCopied] = useState(false);

  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => process.env.NEXT_PUBLIC_APP_URL || "https://streakgram-app.vercel.app"
  );

  const referralUrl = useMemo(() => {
    const username = currentUser?.username || "learner";
    return `${origin}/signup?ref=${encodeURIComponent(username)}`;
  }, [currentUser?.username, origin]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      toast.success("Referral link copied! Share it to earn +100 XP.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy automatically. Please copy the link manually.");
    }
  };

  const handleShare = async () => {
    const shareText = `Join me on StreakGram to build daily learning streaks! Sign up with my invite link:`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Join me on StreakGram",
          text: shareText,
          url: referralUrl,
        });
        return;
      } catch {
        // User canceled or unsupported
      }
    }
    handleCopy();
  };

  const qualifiedCount = referrals.filter((r) => r.status === "qualified").length;
  const totalReferralXp = referrals.reduce((s, r) => s + r.xp_awarded, 0);

  return (
    <div className="sg-surface rounded-2xl p-4 sm:p-5 space-y-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
            <Gift className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Invite Friends · +100 XP
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Earn 100 XP when a friend registers & completes onboarding.
            </p>
          </div>
        </div>
        {qualifiedCount > 0 && (
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
            +{totalReferralXp} XP earned
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2">
        <input
          type="text"
          readOnly
          value={referralUrl}
          aria-label="Your referral link"
          className="w-full bg-transparent text-xs font-mono text-[var(--text-secondary)] focus:outline-none truncate"
        />
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-violet-600 hover:bg-violet-500 px-2.5 py-1.5 text-xs font-medium text-white transition"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
        <button
          type="button"
          onClick={handleShare}
          title="Share referral link"
          className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] p-1.5 text-[var(--text-secondary)] transition"
        >
          <Share2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {!compact && (
        <div className="pt-1">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] mb-2">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Users className="h-3.5 w-3.5" /> Invited Learners ({referrals.length})
            </span>
            <span>{qualifiedCount} qualified</span>
          </div>
          {referrals.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] rounded-xl bg-[var(--bg-elevated)] p-3">
              No referrals yet. Share your link with classmates or study partners!
            </p>
          ) : (
            <div className="space-y-2">
              {referrals.map((ref) => (
                <div
                  key={ref.id}
                  className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] px-3 py-2"
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      src={ref.referred_user?.avatar_url}
                      name={ref.referred_user?.full_name || "Learner"}
                      size="xs"
                    />
                    <div>
                      <p className="text-xs font-medium text-[var(--text-primary)]">
                        {ref.referred_user?.full_name || "Invited User"}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        @{ref.referred_user?.username || "pending"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      ref.status === "qualified"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    {ref.status === "qualified"
                      ? `+${ref.xp_awarded} XP`
                      : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
