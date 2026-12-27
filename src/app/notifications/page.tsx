"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  Bell,
  CheckCheck,
  Flame,
  Gift,
  MessageCircle,
  Snowflake,
  Trophy,
  UserPlus,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { useStreakGram } from "@/lib/data/provider";
import type { NotificationType } from "@/lib/data/types";
import { cn, formatRelativeTime } from "@/lib/utils";

const TYPE_ICONS: Record<
  NotificationType,
  React.ComponentType<{ className?: string }>
> = {
  follow: UserPlus,
  reaction: Flame,
  comment: MessageCircle,
  leaderboard: Trophy,
  achievement: Award,
  streak_freeze: Snowflake,
  referral: Gift,
};

export default function NotificationsPage() {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useStreakGram();
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const items =
    filter === "unread"
      ? notifications.filter((n) => !n.is_read)
      : notifications;

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <Bell className="h-6 w-6 text-violet-400" />
              Notifications
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Stay updated on followers, reactions, comments, and milestone awards.
            </p>
          </div>
          {unreadNotificationsCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold transition"
            >
              <CheckCheck className="h-4 w-4 text-emerald-400" />
              Mark all read ({unreadNotificationsCount})
            </button>
          )}
        </div>

        <div className="inline-flex rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-1">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={cn(
              "rounded-lg px-4 py-1.5 text-xs font-bold transition",
              filter === "all"
                ? "sg-gradient text-white"
                : "text-[var(--text-secondary)]"
            )}
          >
            All ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("unread")}
            className={cn(
              "rounded-lg px-4 py-1.5 text-xs font-bold transition",
              filter === "unread"
                ? "sg-gradient text-white"
                : "text-[var(--text-secondary)]"
            )}
          >
            Unread ({unreadNotificationsCount})
          </button>
        </div>

        {items.length === 0 ? (
          <div className="sg-surface rounded-2xl p-10 text-center space-y-2">
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              {filter === "unread"
                ? "You're all caught up!"
                : "No notifications yet."}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Check in daily and interact with peers to earn reactions and badges.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {items.map((notif) => {
              const Icon = TYPE_ICONS[notif.type] || Bell;
              return (
                <div
                  key={notif.id}
                  onClick={() => {
                    if (!notif.is_read) markNotificationRead(notif.id);
                  }}
                  className={cn(
                    "sg-surface rounded-2xl p-4 flex items-start gap-3 transition cursor-pointer",
                    !notif.is_read &&
                      "border-violet-500/40 bg-violet-500/[0.06]"
                  )}
                >
                  {notif.actor ? (
                    <Avatar
                      src={notif.actor.avatar_url}
                      name={notif.actor.full_name}
                      size="sm"
                      isPro={notif.actor.is_pro}
                    />
                  ) : (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-violet-400">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {notif.title}
                      </p>
                      <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                        {formatRelativeTime(notif.created_at)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {notif.body}
                    </p>
                    {notif.link_url && (
                      <Link
                        href={notif.link_url}
                        className="mt-2 inline-block text-xs font-semibold text-violet-400 hover:underline"
                      >
                        View details →
                      </Link>
                    )}
                  </div>

                  {!notif.is_read && (
                    <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-violet-500" />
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
