"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  Flag,
  Flame,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Share2,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { Post, ReactionType } from "@/lib/data/types";
import { LEARNING_CATEGORIES } from "@/lib/data/types";
import { useStreakGram } from "@/lib/data/provider";
import { Avatar } from "@/components/ui/Avatar";
import { cn, formatMinutes, formatRelativeTime } from "@/lib/utils";
import { GitHubIcon } from "@/components/ui/GitHubIcon";

const CATEGORY_COLORS: Record<string, string> = {
  Coding: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  "AI/ML": "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30",
  "Project Building": "bg-blue-500/15 text-blue-300 border-blue-500/30",
  Study: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Reading: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Other: "bg-slate-500/15 text-slate-300 border-slate-500/30",
};

const REACTIONS: { type: ReactionType; emoji: string; label: string }[] = [
  { type: "fire", emoji: "🔥", label: "Fire" },
  { type: "clap", emoji: "👏", label: "Clap" },
  { type: "boost", emoji: "🚀", label: "Boost" },
];

export function PostCard({ post }: { post: Post }) {
  const {
    currentUser,
    toggleReaction,
    addComment,
    editPost,
    deletePost,
    reportPost,
    toggleFollow,
    isFollowing,
  } = useStreakGram();

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editDescription, setEditDescription] = useState(post.description);
  const [editCategory, setEditCategory] = useState(post.category);
  const [editMinutes, setEditMinutes] = useState(post.minutes_spent);

  const [isReporting, setIsReporting] = useState(false);
  const [reportReason, setReportReason] = useState("");

  const author = post.author;
  const isOwner = Boolean(currentUser && currentUser.id === post.user_id);
  const following = author ? isFollowing(author.id) : false;

  const handleReaction = async (type: ReactionType) => {
    if (!currentUser) {
      toast.error("Sign in to react to check-ins.");
      return;
    }
    await toggleReaction(post.id, type);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error("Sign in to post a comment.");
      return;
    }
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    const res = await addComment(post.id, commentText);
    setSubmittingComment(false);
    if (!res.ok) {
      toast.error(res.error || "Could not post comment.");
      return;
    }
    setCommentText("");
    setShowComments(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await editPost(post.id, {
      description: editDescription.trim().slice(0, 280),
      category: editCategory,
      minutes_spent: Number(editMinutes) || post.minutes_spent,
    });
    if (!res.ok) {
      toast.error(res.error || "Failed to update post.");
      return;
    }
    toast.success("Post updated.");
    setIsEditing(false);
  };

  const handleDelete = async () => {
    const res = await deletePost(post.id);
    if (!res.ok) {
      toast.error(res.error || "Failed to delete post.");
      return;
    }
    toast.success("Post deleted.");
    setMenuOpen(false);
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reportReason.trim().length < 5) {
      toast.error("Please enter a brief reason (5+ chars).");
      return;
    }
    await reportPost(post.id, reportReason);
    toast.success("Report submitted for moderation review.");
    setIsReporting(false);
    setReportReason("");
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/profile/${author?.username || ""}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Post profile link copied to clipboard!");
    } catch {
      toast.info(`Share link: ${shareUrl}`);
    }
  };

  const handleCopyCode = async () => {
    if (!post.code_snippet) return;
    try {
      await navigator.clipboard.writeText(post.code_snippet);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <article className="sg-surface rounded-2xl p-4 sm:p-5 transition hover:border-[var(--border-strong)]">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={author ? `/profile/${author.username}` : "/feed"}>
            <Avatar
              src={author?.avatar_url}
              name={author?.full_name || "Learner"}
              size="md"
              isPro={author?.is_pro}
            />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={author ? `/profile/${author.username}` : "/feed"}
                className="font-semibold text-sm text-[var(--text-primary)] hover:underline truncate"
              >
                {author?.full_name || "StreakGram Learner"}
              </Link>
              {author && (
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2 py-0.5 text-[11px] font-bold text-orange-400">
                  <Flame className="h-3 w-3 fill-orange-400" />
                  {author.current_streak}d
                </span>
              )}
              {author?.is_pro && (
                <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-400/30">
                  PRO
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span>@{author?.username || "learner"}</span>
              <span>·</span>
              <time dateTime={post.created_at} suppressHydrationWarning>
                {formatRelativeTime(post.created_at)}
              </time>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isOwner && author && currentUser && (
            <button
              type="button"
              onClick={() => toggleFollow(author.id)}
              className={cn(
                "inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition",
                following
                  ? "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                  : "bg-violet-600/20 text-violet-300 hover:bg-violet-600/30 border border-violet-500/30"
              )}
            >
              {following ? (
                <>
                  <UserCheck className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Following</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Follow</span>
                </>
              )}
            </button>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Post options"
              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] shadow-xl z-20 py-1 text-xs">
                {isOwner ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(true);
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit Post
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-rose-400 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete Post
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsReporting(true);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-amber-400 hover:bg-amber-500/10"
                  >
                    <Flag className="h-3.5 w-3.5" /> Report Post
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Badges row */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
            CATEGORY_COLORS[post.category] || CATEGORY_COLORS.Other
          )}
        >
          {post.category}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
          <Clock className="h-3 w-3 text-blue-400" />
          {formatMinutes(post.minutes_spent)}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-violet-300">
          <Sparkles className="h-3 w-3" />+{post.xp_earned} XP
        </span>
      </div>

      {/* Body or Edit form */}
      {isEditing ? (
        <form onSubmit={handleSaveEdit} className="mt-3 space-y-3 rounded-xl bg-[var(--bg-elevated)] p-3">
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            maxLength={280}
            rows={3}
            className="w-full rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={editCategory}
              onChange={(e) =>
                setEditCategory(e.target.value as Post["category"])
              }
              className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              {LEARNING_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={720}
              value={editMinutes}
              onChange={(e) => setEditMinutes(Number(e.target.value))}
              className="w-24 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <span className="text-xs text-[var(--text-muted)]">mins</span>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded-lg px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      ) : (
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap">
          {post.description}
        </p>
      )}

      {/* Optional Image */}
      {post.image_url && (
        <div className="mt-3 overflow-hidden rounded-xl border border-[var(--border-subtle)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.image_url}
            alt="Learning check-in attachment"
            className="max-h-80 w-full object-cover"
          />
        </div>
      )}

      {/* Optional Code Snippet */}
      {post.code_snippet && (
        <div className="mt-3 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#0b0d14]">
          <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Code2 className="h-3.5 w-3.5 text-violet-400" />
              snippet
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition"
            >
              {copiedCode ? (
                <Check className="h-3 w-3 text-emerald-400" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              {copiedCode ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="overflow-x-auto p-3 text-xs font-mono leading-relaxed text-slate-200">
            <code>{post.code_snippet}</code>
          </pre>
        </div>
      )}

      {/* Optional GitHub & Resource links */}
      {(post.github_url || post.resource_url) && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {post.github_url && (
            <a
              href={post.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              GitHub Repository
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          )}
          {post.resource_url && (
            <a
              href={post.resource_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition"
            >
              <ExternalLink className="h-3.5 w-3.5 text-blue-400" />
              Learning Resource
            </a>
          )}
        </div>
      )}

      {/* Interaction bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
        <div className="flex items-center gap-1.5">
          {REACTIONS.map(({ type, emoji, label }) => {
            const active = post.user_reactions.includes(type);
            const count = post.reaction_counts[type] ?? 0;
            return (
              <button
                key={type}
                type="button"
                onClick={() => handleReaction(type)}
                aria-label={`${label} reaction (${count})`}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition active:scale-95",
                  active
                    ? "bg-violet-600/25 text-violet-200 border border-violet-500/50"
                    : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-transparent hover:bg-[var(--bg-hover)]"
                )}
              >
                <span>{emoji}</span>
                <span>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowComments((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{post.comments_count}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share post"
            className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Report inline modal */}
      {isReporting && (
        <form
          onSubmit={handleReportSubmit}
          className="mt-3 rounded-xl bg-[var(--bg-elevated)] border border-amber-500/30 p-3 space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-300">
              Report Inappropriate Content
            </span>
            <button
              type="button"
              onClick={() => setIsReporting(false)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <input
            type="text"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Describe the issue (spam, harassment, misleading...)"
            className="w-full rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-amber-500 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-amber-400"
            >
              Submit Report
            </button>
          </div>
        </form>
      )}

      {/* Comments Section */}
      {showComments && (
        <div className="mt-3 space-y-3 border-t border-[var(--border-subtle)] pt-3">
          {(post.comments ?? []).length > 0 ? (
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {(post.comments ?? []).map((cmt) => (
                <div
                  key={cmt.id}
                  className="flex items-start gap-2.5 rounded-xl bg-[var(--bg-elevated)] p-2.5"
                >
                  <Avatar
                    src={cmt.author?.avatar_url}
                    name={cmt.author?.full_name || "User"}
                    size="xs"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {cmt.author?.full_name || "Learner"}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {formatRelativeTime(cmt.created_at)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {cmt.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">
              No comments yet. Encourage this learner!
            </p>
          )}

          <form onSubmit={handleAddComment} className="flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write an encouraging comment..."
              maxLength={500}
              className="flex-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            <button
              type="submit"
              disabled={submittingComment || !commentText.trim()}
              className="rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 transition"
            >
              Post
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
