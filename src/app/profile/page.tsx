"use client";

import React from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { ProfileView } from "@/components/profile/ProfileView";
import { useStreakGram } from "@/lib/data/provider";

export default function MyProfilePage() {
  const { currentUser, loading } = useStreakGram();

  return (
    <AppShell>
      {loading ? (
        <div className="h-80 rounded-2xl bg-[var(--bg-surface)] animate-pulse" />
      ) : !currentUser ? (
        <div className="sg-surface rounded-2xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold">Sign in to view your profile</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Track your streaks, customize skills, and share your public learning card.
          </p>
          <Link
            href="/login"
            className="inline-block rounded-xl sg-gradient px-5 py-2.5 text-xs font-bold text-white"
          >
            Sign In
          </Link>
        </div>
      ) : (
        <ProfileView profile={currentUser} />
      )}
    </AppShell>
  );
}
