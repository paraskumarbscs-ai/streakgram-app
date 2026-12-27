"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { UserX } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProfileView } from "@/components/profile/ProfileView";
import { useStreakGram } from "@/lib/data/provider";

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const username = decodeURIComponent(params.username || "").toLowerCase();
  const { profiles, loading } = useStreakGram();

  const profile = profiles.find(
    (p) => p.username.toLowerCase() === username
  );

  return (
    <AppShell>
      {loading ? (
        <div className="h-80 rounded-2xl bg-[var(--bg-surface)] animate-pulse" />
      ) : !profile ? (
        <div className="sg-surface rounded-2xl p-10 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-elevated)] text-[var(--text-muted)]">
            <UserX className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-bold">Learner Not Found</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            No user with handle <code className="font-mono">@{username}</code> was found.
          </p>
          <Link
            href="/search"
            className="inline-block rounded-xl sg-gradient px-5 py-2.5 text-xs font-bold text-white"
          >
            Search Learners
          </Link>
        </div>
      ) : (
        <ProfileView profile={profile} />
      )}
    </AppShell>
  );
}
