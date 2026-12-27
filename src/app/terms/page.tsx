import Link from "next/link";
import { FileText } from "lucide-react";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] py-12 px-4">
      <div className="mx-auto max-w-3xl sg-surface rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileText className="h-6 w-6 text-blue-400" />
            <h1 className="text-2xl font-extrabold">Terms of Service</h1>
          </div>
          <Link href="/" className="text-xs font-semibold text-violet-400 hover:underline">
            Back to StreakGram
          </Link>
        </div>

        <p className="text-xs text-[var(--text-muted)]">
          Effective Date: December 27, 2026
        </p>

        <section className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            1. Community Accountability & Conduct
          </h2>
          <p>
            StreakGram is a supportive learning community. Users agree to post
            authentic learning updates, treat peers respectfully in comments,
            and refrain from spam, harassment, or automated XP manipulation.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            2. Fair Gamification & Referrals
          </h2>
          <p>
            Daily XP, streaks, achievements, and referral rewards are validated
            server-side. Self-referrals, duplicate daily XP farming, and
            automated check-in abuse may result in reward revocation.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            3. StreakGram Pro Subscriptions
          </h2>
          <p>
            StreakGram Pro ($4.99/month) provides Streak Freezes, extended
            analytics, custom badges, and AI summaries when live billing is
            enabled. Demo Mode checkouts are simulations only and process no
            real charges.
          </p>
        </section>
      </div>
    </div>
  );
}
