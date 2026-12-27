"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Compass, Flame, Sparkles, UserCheck, UserPlus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { PostCard } from "@/components/feed/PostCard";
import { useStreakGram } from "@/lib/data/provider";
import { LEARNING_CATEGORIES, type LearningCategory } from "@/lib/data/types";
import { cn } from "@/lib/utils";

export default function ExplorePage() {
  const {
    currentUser,
    profiles,
    getFeedPosts,
    isFollowing,
    toggleFollow,
  } = useStreakGram();
  const [category, setCategory] = useState<LearningCategory | "All">("All");

  const risingLearners = useMemo(
    () =>
      profiles
        .filter((p) => p.id !== currentUser?.id)
        .slice()
        .sort((a, b) => b.current_streak - a.current_streak)
        .slice(0, 6),
    [profiles, currentUser?.id]
  );

  const explorePosts = useMemo(() => {
    const all = getFeedPosts("explore");
    return category === "All"
      ? all
      : all.filter((p) => p.category === category);
  }, [getFeedPosts, category]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <Compass className="h-6 w-6 text-blue-400" />
              Explore Community
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Discover consistent builders, students, and AI/ML engineers around the world.
            </p>
          </div>
          <Link
            href="/search"
            className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] px-4 py-2 text-xs font-semibold"
          >
            Search All Users
          </Link>
        </div>

        {/* Rising Learners Grid */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-400" /> Consistent Learners to Follow
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {risingLearners.map((person) => {
              const followed = isFollowing(person.id);
              return (
                <div
                  key={person.id}
                  className="sg-surface rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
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
                        <div className="text-sm font-bold truncate hover:underline">
                          {person.full_name}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] truncate">
                          @{person.username}
                        </div>
                      </div>
                    </Link>

                    {currentUser && (
                      <button
                        type="button"
                        onClick={() => toggleFollow(person.id)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition shrink-0",
                          followed
                            ? "bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                            : "bg-violet-600 hover:bg-violet-500 text-white"
                        )}
                      >
                        {followed ? (
                          <>
                            <UserCheck className="h-3.5 w-3.5" /> Following
                          </>
                        ) : (
                          <>
                            <UserPlus className="h-3.5 w-3.5" /> Follow
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                    {person.bio}
                  </p>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-[var(--border-subtle)]">
                    <span className="inline-flex items-center gap-1 font-bold text-orange-400">
                      <Flame className="h-3.5 w-3.5 fill-orange-400" />
                      {person.current_streak}d streak
                    </span>
                    <span className="text-[var(--text-muted)]">
                      {person.total_xp.toLocaleString()} XP
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Public Posts by Category */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold">Recent Public Check-Ins</h2>
            <div className="flex flex-wrap gap-1.5">
              {(["All", ...LEARNING_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-semibold transition",
                    category === cat
                      ? "bg-blue-600 text-white"
                      : "bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {explorePosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
