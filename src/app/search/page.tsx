"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Flame, Search, UserCheck, UserPlus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { useStreakGram } from "@/lib/data/provider";
import { cn } from "@/lib/utils";

const QUICK_SKILLS = ["All", "Python", "TypeScript", "Java", "PyTorch", "C++", "Rust"];

export default function SearchPage() {
  const { currentUser, profiles, isFollowing, toggleFollow } = useStreakGram();
  const [query, setQuery] = useState("");
  const [skillFilter, setSkillFilter] = useState("All");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return profiles.filter((p) => {
      if (skillFilter !== "All") {
        const hasSkill =
          p.skills.some((s) => s.toLowerCase() === skillFilter.toLowerCase()) ||
          p.learning_interests.some(
            (i) => i.toLowerCase() === skillFilter.toLowerCase()
          );
        if (!hasSkill) return false;
      }
      if (!q) return true;
      return (
        p.username.toLowerCase().includes(q) ||
        p.full_name.toLowerCase().includes(q) ||
        p.bio.toLowerCase().includes(q) ||
        p.skills.some((s) => s.toLowerCase().includes(q)) ||
        p.learning_interests.some((i) => i.toLowerCase().includes(q))
      );
    });
  }, [profiles, query, skillFilter]);

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Search className="h-6 w-6 text-violet-400" />
            Search Learners
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Find study buddies by name, handle, programming language, or learning goal.
          </p>
        </div>

        <div className="sg-surface rounded-2xl p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search @username, name, skills (e.g. PyTorch, Rust, Next.js)..."
              className="w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_SKILLS.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => setSkillFilter(skill)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold transition",
                  skillFilter === skill
                    ? "bg-violet-600 text-white"
                    : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                )}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>

        {results.length === 0 ? (
          <div className="sg-surface rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
            No learners matched &ldquo;{query}&rdquo;. Try another skill or handle.
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((person) => {
              const isSelf = currentUser?.id === person.id;
              const followed = isFollowing(person.id);
              return (
                <div
                  key={person.id}
                  className="sg-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <Link
                    href={`/profile/${person.username}`}
                    className="flex items-start gap-3 min-w-0 flex-1"
                  >
                    <Avatar
                      src={person.avatar_url}
                      name={person.full_name}
                      size="md"
                      isPro={person.is_pro}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold hover:underline">
                          {person.full_name}
                        </span>
                        <span className="text-xs text-[var(--text-muted)]">
                          @{person.username}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2 py-0.5 text-[11px] font-bold text-orange-400">
                          <Flame className="h-3 w-3 fill-orange-400" />
                          {person.current_streak}d
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)] line-clamp-1">
                        {person.bio}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {person.skills.slice(0, 4).map((s) => (
                          <span
                            key={s}
                            className="rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>

                  {!isSelf && currentUser && (
                    <button
                      type="button"
                      onClick={() => toggleFollow(person.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition shrink-0",
                        followed
                          ? "bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                          : "sg-gradient text-white"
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
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
