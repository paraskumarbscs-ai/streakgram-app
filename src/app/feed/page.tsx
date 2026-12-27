"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Flame, Plus, Search } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PostCard } from "@/components/feed/PostCard";
import { useStreakGram } from "@/lib/data/provider";
import { LEARNING_CATEGORIES, type LearningCategory } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 5;

export default function FeedPage() {
  const { currentUser, getFeedPosts, loading } = useStreakGram();
  const [tab, setTab] = useState<"following" | "explore">(
    currentUser ? "following" : "explore"
  );
  const [selectedCategory, setSelectedCategory] = useState<
    LearningCategory | "All"
  >("All");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const activeTab = currentUser ? tab : "explore";

  const filteredPosts = useMemo(() => {
    const base = getFeedPosts(activeTab);
    return base.filter((post) => {
      if (selectedCategory !== "All" && post.category !== selectedCategory) {
        return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const matchDesc = post.description.toLowerCase().includes(q);
        const matchUser =
          post.author?.username.toLowerCase().includes(q) ||
          post.author?.full_name.toLowerCase().includes(q);
        if (!matchDesc && !matchUser) return false;
      }
      return true;
    });
  }, [getFeedPosts, activeTab, selectedCategory, query]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredPosts.length;

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <Flame className="h-6 w-6 text-orange-400 fill-orange-400" />
              Social Feed
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Celebrate daily consistency, react with 🔥👏🚀, and learn in public.
            </p>
          </div>
          <Link
            href="/check-in"
            className="inline-flex items-center gap-1.5 rounded-xl sg-gradient px-4 py-2.5 text-xs font-bold text-white shadow"
          >
            <Plus className="h-4 w-4" /> New Check-In
          </Link>
        </div>

        {/* Following | Explore Tabs + Search */}
        <div className="sg-surface rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-[var(--bg-elevated)] p-1">
              {currentUser && (
                <button
                  type="button"
                  onClick={() => {
                    setTab("following");
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={cn(
                    "rounded-lg px-4 py-1.5 text-xs font-bold transition",
                    activeTab === "following"
                      ? "sg-gradient text-white shadow"
                      : "text-[var(--text-secondary)]"
                  )}
                >
                  Following
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setTab("explore");
                  setVisibleCount(PAGE_SIZE);
                }}
                className={cn(
                  "rounded-lg px-4 py-1.5 text-xs font-bold transition",
                  activeTab === "explore"
                    ? "sg-gradient text-white shadow"
                    : "text-[var(--text-secondary)]"
                )}
              >
                Explore
              </button>
            </div>

            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter posts or @username..."
                className="w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] pl-8 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["All", ...LEARNING_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={cn(
                  "rounded-full px-3 py-1 text-[11px] font-semibold transition",
                  selectedCategory === cat
                    ? "bg-violet-600 text-white"
                    : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Posts List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 rounded-2xl bg-[var(--bg-surface)] animate-pulse"
              />
            ))}
          </div>
        ) : visiblePosts.length === 0 ? (
          <div className="sg-surface rounded-2xl p-10 text-center space-y-3">
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              No matching check-ins found.
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Try switching to Explore, clearing filters, or posting your own update!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visiblePosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}

            {hasMore && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-6 py-2.5 text-xs font-bold transition"
                >
                  Load More Check-Ins ({filteredPosts.length - visiblePosts.length} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
