"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  Award,
  BarChart3,
  Bell,
  Compass,
  Crown,
  Flame,
  Home,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Sun,
  Trophy,
  User,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useStreakGram, useTheme } from "@/lib/data/provider";
import { Avatar } from "@/components/ui/Avatar";
import { ReferralCard } from "@/components/referral/ReferralCard";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: React.ReactNode;
  hideRightSidebar?: boolean;
}

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/feed", label: "Social Feed", icon: Flame },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/analytics", label: "Analytics & AI", icon: BarChart3 },
  { href: "/achievements", label: "Achievements", icon: Award },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/search", label: "Find Learners", icon: Search },
  { href: "/profile", label: "My Profile", icon: User },
  { href: "/pro", label: "StreakGram Pro", icon: Crown },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children, hideRightSidebar = false }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const {
    mode,
    configurationError,
    liveError,
    currentUser,
    profiles,
    unreadNotificationsCount,
    getLeaderboard,
    isFollowing,
    toggleFollow,
    switchDemoUser,
    resetDemoData,
    logout,
  } = useStreakGram();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const topLeaderboard = getLeaderboard("global").slice(0, 3);
  const suggestedLearners = profiles
    .filter((p) => p.id !== currentUser?.id && !isFollowing(p.id))
    .slice(0, 3);

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out.");
    router.push("/login");
  };

  if (configurationError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-lg sg-surface rounded-2xl p-6 space-y-4 border border-rose-500/40">
          <div className="flex items-center gap-3 text-rose-400">
            <AlertTriangle className="h-6 w-6 shrink-0" />
            <h1 className="text-lg font-bold">
              Live Production Mode Configuration Required
            </h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {configurationError}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            StreakGram never silently falls back from Live Mode to Demo Mode. Set
            your Supabase environment variables in <code>.env.local</code> (or
            set <code>NEXT_PUBLIC_APP_MODE=demo</code> for local Demo Mode).
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Visible Mode Indicator Bar */}
      <div className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 sm:px-6 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl sg-gradient text-white shadow">
                <Flame className="h-4.5 w-4.5 fill-white" />
              </div>
              <span className="font-bold text-sm tracking-tight">StreakGram</span>
            </Link>

            {mode === "demo" ? (
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                <span>DEMO MODE</span>
                <span className="hidden sm:inline text-amber-200/80 font-normal">
                  · Local Persistence
                </span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>LIVE MODE</span>
                <span className="hidden sm:inline text-emerald-200/80 font-normal">
                  · Supabase Connected
                </span>
              </div>
            )}

            {liveError && (
              <span className="text-xs text-rose-400 truncate max-w-[200px]">
                {liveError}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {mode === "demo" && (
              <div className="hidden md:flex items-center gap-1.5">
                <select
                  aria-label="Switch Demo Account"
                  value={currentUser?.id || ""}
                  onChange={(e) => {
                    if (e.target.value) {
                      switchDemoUser(e.target.value);
                      toast.success("Switched demo learner account");
                    }
                  }}
                  className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-[var(--text-primary)] focus:outline-none"
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      @{p.username} ({p.current_streak}d 🔥)
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    toast.success("Demo workspace reset to default seed data.");
                  }}
                  title="Reset Demo Mode Data"
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] px-2 py-1 text-xs text-[var(--text-secondary)] transition"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light/Dark Theme"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-300" />
              ) : (
                <Moon className="h-4 w-4 text-violet-600" />
              )}
            </button>

            <Link
              href="/notifications"
              aria-label="Notifications"
              className="relative rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition"
            >
              <Bell className="h-4 w-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unreadNotificationsCount}
                </span>
              )}
            </Link>

            <Link
              href="/check-in"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl sg-gradient px-3 py-1.5 text-xs font-bold text-white shadow hover:opacity-95 transition"
            >
              <Plus className="h-3.5 w-3.5" /> Check-In
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Navigation Menu"
              className="lg:hidden rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Slide-Over Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] p-4 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl sg-gradient text-white">
                    <Flame className="h-5 w-5 fill-white" />
                  </div>
                  <div>
                    <div className="font-bold text-base">StreakGram</div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      Build Consistency Daily
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-[var(--text-muted)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                  const active =
                    href === "/" ? pathname === "/" : pathname.startsWith(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition",
                        active
                          ? "bg-violet-600/20 text-violet-300 border border-violet-500/30"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        {label}
                      </span>
                      {href === "/notifications" && unreadNotificationsCount > 0 && (
                        <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                          {unreadNotificationsCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>

              {mode === "demo" && (
                <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                    Demo Account Switcher
                  </div>
                  <select
                    value={currentUser?.id || ""}
                    onChange={(e) => switchDemoUser(e.target.value)}
                    className="w-full rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-2.5 py-2 text-xs"
                  >
                    {profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        @{p.username} ({p.current_streak}d 🔥)
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)]">
              {currentUser ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-500/10"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl sg-gradient px-3 py-2.5 text-sm font-semibold text-white"
                >
                  <LogIn className="h-4 w-4" /> Sign In
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main 3-Column Container */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-3 sm:px-6 pt-5 pb-24 lg:pb-10">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between sticky top-16 h-[calc(100vh-5rem)]">
          <div className="space-y-4 overflow-y-auto pr-1">
            <Link href="/" className="flex items-center gap-3 px-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl sg-gradient sg-glow text-white shadow-lg">
                <Flame className="h-5 w-5 fill-white" />
              </div>
              <div>
                <div className="text-lg font-extrabold tracking-tight">
                  StreakGram
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Social Learning Platform
                </div>
              </div>
            </Link>

            <Link
              href="/check-in"
              className="flex items-center justify-center gap-2 rounded-2xl sg-gradient sg-glow py-3 px-4 text-sm font-bold text-white shadow-lg transition hover:opacity-95"
            >
              <Sparkles className="h-4 w-4" /> Daily Check-In
            </Link>

            <nav className="space-y-1">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active =
                  href === "/" ? pathname === "/" : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                      active
                        ? "bg-violet-600/18 text-violet-300 border border-violet-500/30 font-semibold"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={cn(
                          "h-4 w-4",
                          active
                            ? "text-violet-400"
                            : href === "/pro"
                            ? "text-amber-400"
                            : ""
                        )}
                      />
                      {label}
                    </span>
                    {href === "/notifications" && unreadNotificationsCount > 0 && (
                      <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        {unreadNotificationsCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Bottom User Card */}
          <div className="pt-3 border-t border-[var(--border-subtle)]">
            {currentUser ? (
              <div className="sg-surface rounded-2xl p-3 flex items-center justify-between gap-2">
                <Link
                  href="/profile"
                  className="flex items-center gap-2.5 min-w-0"
                >
                  <Avatar
                    src={currentUser.avatar_url}
                    name={currentUser.full_name}
                    size="sm"
                    isPro={currentUser.is_pro}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">
                      {currentUser.full_name}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
                      <span>🔥 {currentUser.current_streak}d</span>
                      <span>·</span>
                      <span>{currentUser.total_xp} XP</span>
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign Out"
                  className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-rose-400 transition"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  href="/login"
                  className="flex items-center justify-center gap-2 rounded-xl sg-gradient py-2.5 text-xs font-bold text-white"
                >
                  <LogIn className="h-3.5 w-3.5" /> Sign In / Register
                </Link>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">{children}</main>

        {/* Desktop Right Sidebar */}
        {!hideRightSidebar && (
          <aside className="hidden xl:flex w-80 shrink-0 flex-col gap-4 sticky top-16 h-fit">
            {/* Weekly Leaderboard Mini Card */}
            <div className="sg-surface rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold flex items-center gap-1.5">
                  <Trophy className="h-4 w-4 text-amber-400" />
                  Weekly Leaderboard
                </h3>
                <Link
                  href="/leaderboard"
                  className="text-xs font-semibold text-violet-400 hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="space-y-2">
                {topLeaderboard.map((entry) => (
                  <Link
                    key={entry.profile.id}
                    href={`/profile/${entry.profile.username}`}
                    className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] px-3 py-2 hover:bg-[var(--bg-hover)] transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={cn(
                          "w-5 text-center text-xs font-extrabold",
                          entry.rank === 1
                            ? "text-amber-400"
                            : entry.rank === 2
                            ? "text-slate-300"
                            : "text-orange-400"
                        )}
                      >
                        #{entry.rank}
                      </span>
                      <Avatar
                        src={entry.profile.avatar_url}
                        name={entry.profile.full_name}
                        size="xs"
                        isPro={entry.profile.is_pro}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">
                          {entry.profile.full_name}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)]">
                          🔥 {entry.current_streak}d streak
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-violet-400 shrink-0">
                      {entry.weekly_xp} XP
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Suggested Learners */}
            {suggestedLearners.length > 0 && (
              <div className="sg-surface rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-blue-400" />
                    Suggested Learners
                  </h3>
                  <Link
                    href="/search"
                    className="text-xs font-semibold text-violet-400 hover:underline"
                  >
                    Search
                  </Link>
                </div>
                <div className="space-y-2.5">
                  {suggestedLearners.map((person) => {
                    const followed = isFollowing(person.id);
                    return (
                      <div
                        key={person.id}
                        className="flex items-center justify-between gap-2"
                      >
                        <Link
                          href={`/profile/${person.username}`}
                          className="flex items-center gap-2.5 min-w-0"
                        >
                          <Avatar
                            src={person.avatar_url}
                            name={person.full_name}
                            size="sm"
                            isPro={person.is_pro}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate hover:underline">
                              {person.full_name}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] truncate">
                              @{person.username} · {person.current_streak}d 🔥
                            </div>
                          </div>
                        </Link>
                        {currentUser && (
                          <button
                            type="button"
                            onClick={() => toggleFollow(person.id)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition shrink-0",
                              followed
                                ? "bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                                : "bg-violet-600 hover:bg-violet-500 text-white"
                            )}
                          >
                            {followed ? (
                              <UserCheck className="h-3 w-3" />
                            ) : (
                              <UserPlus className="h-3 w-3" />
                            )}
                            {followed ? "Following" : "Follow"}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick Referral Widget */}
            <ReferralCard compact />

            {/* Legal mini links */}
            <div className="flex items-center justify-center gap-4 text-[11px] text-[var(--text-muted)]">
              <Link href="/privacy" className="hover:text-[var(--text-secondary)]">
                Privacy
              </Link>
              <span>·</span>
              <Link href="/terms" className="hover:text-[var(--text-secondary)]">
                Terms
              </Link>
              <span>·</span>
              <Link href="/pro" className="hover:text-[var(--text-secondary)]">
                Pro
              </Link>
            </div>
          </aside>
        )}
      </div>

      {/* Mobile Native Bottom Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-40 lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
          <Link
            href="/"
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium",
              pathname === "/"
                ? "text-violet-400"
                : "text-[var(--text-muted)]"
            )}
          >
            <Home className="h-5 w-5" />
            <span>Home</span>
          </Link>
          <Link
            href="/feed"
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium",
              pathname.startsWith("/feed")
                ? "text-violet-400"
                : "text-[var(--text-muted)]"
            )}
          >
            <Flame className="h-5 w-5" />
            <span>Feed</span>
          </Link>
          <Link
            href="/check-in"
            aria-label="Daily Check-In"
            className="flex -mt-5 h-12 w-12 items-center justify-center rounded-2xl sg-gradient sg-glow text-white shadow-xl"
          >
            <Plus className="h-6 w-6" />
          </Link>
          <Link
            href="/leaderboard"
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium",
              pathname.startsWith("/leaderboard")
                ? "text-violet-400"
                : "text-[var(--text-muted)]"
            )}
          >
            <Trophy className="h-5 w-5" />
            <span>Ranks</span>
          </Link>
          <Link
            href="/profile"
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium",
              pathname.startsWith("/profile")
                ? "text-violet-400"
                : "text-[var(--text-muted)]"
            )}
          >
            <User className="h-5 w-5" />
            <span>Profile</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
