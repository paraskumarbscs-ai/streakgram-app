"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Flame, Search, UserCheck, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { useStreakGram } from "@/lib/data/provider";

export default function FollowingPage() {
  const { currentUser, profiles, follows, toggleFollow } = useStreakGram();
  const [query, setQuery] = useState("");

  const followingUsers = useMemo(() => {
    if (!currentUser) return [];
    const followingIds = new Set(
      follows
        .filter((f) => f.follower_id === currentUser.id)
        .map((f) => f.following_id)
    );
    return profiles.filter((p) => {
      if (!followingIds.has(p.id)) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        p.full_name.toLowerCase().includes(q) ||
        p.username.toLowerCase().includes(q)
      );
    });
  }, [currentUser, follows, profiles, query]);

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <Users className="h-6 w-6 text-blue-400" />
              Following
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Accountability partners whose daily check-ins appear in your Following feed.
            </p>
          </div>
          <Link
            href="/followers"
            className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold"
          >
            View Followers
          </Link>
        </div>

        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter following by name or @username..."
            className="w-full rounded-xl sg-surface pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>

        {followingUsers.length === 0 ? (
          <div className="sg-surface rounded-2xl p-10 text-center space-y-3">
            <p className="text-sm text-[var(--text-secondary)]">
              You aren&apos;t following anyone matching this filter yet.
            </p>
            <Link
              href="/search"
              className="inline-block rounded-xl sg-gradient px-4 py-2 text-xs font-bold text-white"
            >
              Find Learners
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {followingUsers.map((person) => (
              <div
                key={person.id}
                className="sg-surface rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <Link
                  href={`/profile/${person.username}`}
                  className="flex items-center gap-3 min-w-0"
                >
                  <Avatar
                    src={person.avatar_url}
                    name={person.full_name}
                    size="md"
                    isPro={person.is_pro}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold truncate hover:underline">
                        {person.full_name}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2 py-0.5 text-[11px] font-bold text-orange-400">
                        <Flame className="h-3 w-3 fill-orange-400" />
                        {person.current_streak}d
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      @{person.username} · {person.bio}
                    </p>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => toggleFollow(person.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-rose-500/15 hover:text-rose-300 px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] transition shrink-0"
                >
                  <UserCheck className="h-3.5 w-3.5" /> Following
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
