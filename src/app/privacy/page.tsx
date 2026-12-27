import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] py-12 px-4">
      <div className="mx-auto max-w-3xl sg-surface rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-violet-400" />
            <h1 className="text-2xl font-extrabold">Privacy Policy</h1>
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
            1. Information We Collect
          </h2>
          <p>
            StreakGram collects account details you provide during registration
            (name, unique username, email address, timezone, and optional links
            such as GitHub), along with learning check-ins, comments, reactions,
            and streak activity logs.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            2. Private vs. Public Data
          </h2>
          <p>
            Your email address, authentication tokens, private notifications,
            XP transaction logs, and subscription details are strictly isolated
            using Row Level Security policies and are never exposed on public
            profile pages. Public check-in posts, usernames, streaks, and earned
            badges are visible to the StreakGram community.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            3. Demo Mode Storage
          </h2>
          <p>
            When operating in Demo Mode, all interactions are stored strictly in
            your browser&apos;s localStorage and are never transmitted to external
            databases.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            4. Data Portability & Control
          </h2>
          <p>
            You may export your learning history in JSON format at any time from
            Account Settings or edit/delete any check-in post you authored.
          </p>
        </section>
      </div>
    </div>
  );
}
