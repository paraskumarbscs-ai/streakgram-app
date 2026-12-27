"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { getAppEnvironment, type AppMode } from "@/lib/config/env";
import { useDemoStore } from "@/lib/data/demo-store";
import {
  buildLiveLeaderboard,
  fetchLiveSnapshot,
  liveAddComment,
  liveReportPost,
  liveSubmitCheckIn,
  liveToggleFollow,
  liveToggleReaction,
  type LiveSnapshot,
} from "@/lib/data/supabase-repository";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  AccentTheme,
  CheckInInput,
  CheckInResult,
  Comment,
  DailyActivity,
  Follow,
  LeaderboardEntry,
  Notification,
  Post,
  Profile,
  ReactionType,
  Referral,
  Subscription,
  ThemeMode,
  UserAchievement,
} from "@/lib/data/types";

interface ThemeContextValue {
  theme: ThemeMode;
  accent: AccentTheme;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setAccent: (accent: AccentTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const themeListeners = new Set<() => void>();

function emitThemeChange() {
  themeListeners.forEach((listener) => listener());
}

function subscribeThemeStore(listener: () => void) {
  themeListeners.add(listener);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", listener);
  }
  return () => {
    themeListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", listener);
    }
  };
}

function getThemeSnapshot(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  const saved = window.localStorage.getItem("streakgram_theme");
  return saved === "light" ? "light" : "dark";
}

function getAccentSnapshot(): AccentTheme {
  if (typeof window === "undefined") return "aurora";
  const saved = window.localStorage.getItem("streakgram_accent");
  if (
    saved === "aurora" ||
    saved === "cyber" ||
    saved === "ember" ||
    saved === "emerald"
  ) {
    return saved;
  }
  return "aurora";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeThemeStore,
    getThemeSnapshot,
    () => "dark" as ThemeMode
  );
  const accent = useSyncExternalStore(
    subscribeThemeStore,
    getAccentSnapshot,
    () => "aurora" as AccentTheme
  );

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove("light", "dark");
    html.classList.add(theme);
    html.setAttribute("data-accent", accent);
  }, [theme, accent]);

  const setTheme = useCallback((next: ThemeMode) => {
    window.localStorage.setItem("streakgram_theme", next);
    emitThemeChange();
  }, []);
  const toggleTheme = useCallback(() => {
    const next = getThemeSnapshot() === "dark" ? "light" : "dark";
    window.localStorage.setItem("streakgram_theme", next);
    emitThemeChange();
  }, []);
  const setAccent = useCallback((next: AccentTheme) => {
    window.localStorage.setItem("streakgram_accent", next);
    emitThemeChange();
  }, []);

  const value = useMemo(
    () => ({ theme, accent, setTheme, toggleTheme, setAccent }),
    [theme, accent, setTheme, toggleTheme, setAccent]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}

export interface StreakGramContextValue {
  mode: AppMode;
  loading: boolean;
  configurationError: string | null;
  liveError: string | null;
  currentUser: Profile | null;
  profiles: Profile[];
  posts: Post[];
  follows: Follow[];
  dailyActivities: DailyActivity[];
  userAchievements: UserAchievement[];
  notifications: Notification[];
  referrals: Referral[];
  subscription: Subscription | null;
  unreadNotificationsCount: number;
  getFeedPosts: (tab: "explore" | "following") => Post[];
  getLeaderboard: (scope: "global" | "friends") => LeaderboardEntry[];
  isFollowing: (targetUserId: string) => boolean;
  refresh: () => Promise<void>;
  submitCheckIn: (
    input: CheckInInput
  ) => Promise<{ ok: boolean; result?: CheckInResult; error?: string }>;
  toggleReaction: (postId: string, type: ReactionType) => Promise<void>;
  addComment: (
    postId: string,
    content: string
  ) => Promise<{ ok: boolean; comment?: Comment; error?: string }>;
  editPost: (
    postId: string,
    updates: Partial<
      Pick<
        Post,
        | "description"
        | "category"
        | "minutes_spent"
        | "code_snippet"
        | "github_url"
        | "resource_url"
      >
    >
  ) => Promise<{ ok: boolean; error?: string }>;
  deletePost: (postId: string) => Promise<{ ok: boolean; error?: string }>;
  reportPost: (postId: string, reason: string) => Promise<void>;
  toggleFollow: (targetUserId: string) => Promise<void>;
  updateProfile: (
    updates: Partial<Profile>
  ) => Promise<{ ok: boolean; error?: string }>;
  completeOnboarding: (
    updates: Partial<Profile>
  ) => Promise<{ ok: boolean; error?: string }>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  loginWithPassword: (params: {
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  signUpWithPassword: (params: {
    full_name: string;
    username: string;
    email: string;
    password: string;
    referral_code?: string | null;
  }) => Promise<{ ok: boolean; needsEmailVerification?: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  switchDemoUser: (userId: string) => void;
  resetDemoData: () => void;
  activateDemoPro: () => void;
}

const StreakGramContext = createContext<StreakGramContextValue | null>(null);

export function StreakGramProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const env = useMemo(() => getAppEnvironment(), []);
  const demo = useDemoStore();
  const [liveSnapshot, setLiveSnapshot] = useState<LiveSnapshot>({
    currentUser: null,
    profiles: [],
    posts: [],
    follows: [],
    dailyActivities: [],
    userAchievements: [],
    notifications: [],
    referrals: [],
    subscription: null,
  });
  const [liveLoading, setLiveLoading] = useState(
    env.mode === "live" && !env.configurationError
  );
  const [liveError, setLiveError] = useState<string | null>(null);

  const refreshLive = useCallback(async () => {
    if (env.mode !== "live" || env.configurationError) return;
    try {
      setLiveError(null);
      const snap = await fetchLiveSnapshot();
      setLiveSnapshot(snap);
    } catch (err) {
      setLiveError(
        err instanceof Error ? err.message : "Failed to sync with Supabase."
      );
    } finally {
      setLiveLoading(false);
    }
  }, [env.mode, env.configurationError]);

  // Hydrate Demo OR Live cleanly without cross-contamination
  useEffect(() => {
    if (env.mode === "demo") {
      demo.hydrate();
      return;
    }
    if (env.configurationError) {
      return;
    }

    let active = true;
    fetchLiveSnapshot()
      .then((snap) => {
        if (!active) return;
        setLiveError(null);
        setLiveSnapshot(snap);
      })
      .catch((err) => {
        if (!active) return;
        setLiveError(
          err instanceof Error ? err.message : "Failed to sync with Supabase."
        );
      })
      .finally(() => {
        if (active) setLiveLoading(false);
      });

    const supabase = getSupabaseBrowserClient();

    const {
      data: { subscription: authSub },
    } = supabase.auth.onAuthStateChange(() => {
      void refreshLive();
    });

    const channel = supabase
      .channel("streakgram-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "posts" },
        () => {
          void refreshLive();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications" },
        () => {
          void refreshLive();
        }
      )
      .subscribe();

    return () => {
      active = false;
      authSub.unsubscribe();
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [env.mode, env.configurationError, refreshLive]);

  const value = useMemo<StreakGramContextValue>(() => {
    if (env.mode === "demo") {
      if (!demo.hydrated) {
        return {
          mode: "demo",
          loading: true,
          configurationError: null,
          liveError: null,
          currentUser: null,
          profiles: [],
          posts: [],
          follows: [],
          dailyActivities: [],
          userAchievements: [],
          notifications: [],
          referrals: [],
          subscription: null,
          unreadNotificationsCount: 0,
          getFeedPosts: () => [],
          getLeaderboard: () => [],
          isFollowing: () => false,
          refresh: async () => {
            demo.hydrate();
          },
          submitCheckIn: async (input) => demo.submitCheckInDemo(input),
          toggleReaction: async (postId, type) => {
            demo.toggleReactionDemo(postId, type);
          },
          addComment: async (postId, content) =>
            demo.addCommentDemo(postId, content),
          editPost: async (postId, updates) =>
            demo.editPostDemo(postId, updates),
          deletePost: async (postId) => demo.deletePostDemo(postId),
          reportPost: async (postId, reason) => {
            demo.reportPostDemo(postId, reason);
          },
          toggleFollow: async (targetUserId) => {
            demo.toggleFollowDemo(targetUserId);
          },
          updateProfile: async (updates) => demo.updateProfileDemo(updates),
          completeOnboarding: async (updates) =>
            demo.completeOnboardingDemo(updates),
          markNotificationRead: async (id) => {
            demo.markNotificationReadDemo(id);
          },
          markAllNotificationsRead: async () => {
            demo.markAllNotificationsReadDemo();
          },
          loginWithPassword: async ({ email }) => demo.loginDemo(email),
          signUpWithPassword: async ({
            full_name,
            username,
            email,
            referral_code,
          }) => {
            const res = demo.signUpDemo({
              full_name,
              username,
              email,
              referral_code,
            });
            return { ...res, needsEmailVerification: false };
          },
          loginWithGoogle: async () => {
            demo.loginDemo("alex_dev");
            return { ok: true };
          },
          logout: async () => {
            demo.logoutDemo();
          },
          switchDemoUser: (id) => demo.switchDemoUser(id),
          resetDemoData: () => demo.resetDemo(),
          activateDemoPro: () => demo.activateProDemo(),
        };
      }

      const db = demo.db;
      const follows = db.follows;
      const enrichedProfiles = db.profiles.map((p) => ({
        ...p,
        followers_count: follows.filter((f) => f.following_id === p.id).length,
        following_count: follows.filter((f) => f.follower_id === p.id).length,
      }));
      const currentUser =
        enrichedProfiles.find((p) => p.id === db.currentUserId) ?? null;
      const userNotifications = db.notifications.filter(
        (n) => n.user_id === db.currentUserId
      ).map((n) => ({
        ...n,
        actor: n.actor_id
          ? enrichedProfiles.find((p) => p.id === n.actor_id) ?? null
          : null,
      }));
      const userReferrals = db.referrals
        .filter((r) => r.referrer_id === db.currentUserId)
        .map((r) => ({
          ...r,
          referred_user: enrichedProfiles.find((p) => p.id === r.referred_id),
        }));
      const subscription =
        db.subscriptions.find((s) => s.user_id === db.currentUserId) ?? null;

      return {
        mode: "demo",
        loading: !demo.hydrated,
        configurationError: null,
        liveError: null,
        currentUser,
        profiles: enrichedProfiles,
        posts: demo.getHydratedPosts("explore"),
        follows,
        dailyActivities: db.dailyActivities.filter(
          (a) => a.user_id === db.currentUserId
        ),
        userAchievements: db.userAchievements.filter(
          (ua) => ua.user_id === db.currentUserId
        ),
        notifications: userNotifications,
        referrals: userReferrals,
        subscription,
        unreadNotificationsCount: userNotifications.filter((n) => !n.is_read)
          .length,
        getFeedPosts: (tab) => demo.getHydratedPosts(tab),
        getLeaderboard: (scope) => demo.getLeaderboardDemo(scope),
        isFollowing: (targetId) =>
          Boolean(
            db.currentUserId &&
              follows.some(
                (f) =>
                  f.follower_id === db.currentUserId &&
                  f.following_id === targetId
              )
          ),
        refresh: async () => {
          demo.hydrate();
        },
        submitCheckIn: async (input) => demo.submitCheckInDemo(input),
        toggleReaction: async (postId, type) => {
          demo.toggleReactionDemo(postId, type);
        },
        addComment: async (postId, content) =>
          demo.addCommentDemo(postId, content),
        editPost: async (postId, updates) => demo.editPostDemo(postId, updates),
        deletePost: async (postId) => demo.deletePostDemo(postId),
        reportPost: async (postId, reason) => {
          demo.reportPostDemo(postId, reason);
        },
        toggleFollow: async (targetUserId) => {
          demo.toggleFollowDemo(targetUserId);
        },
        updateProfile: async (updates) => demo.updateProfileDemo(updates),
        completeOnboarding: async (updates) =>
          demo.completeOnboardingDemo(updates),
        markNotificationRead: async (id) => {
          demo.markNotificationReadDemo(id);
        },
        markAllNotificationsRead: async () => {
          demo.markAllNotificationsReadDemo();
        },
        loginWithPassword: async ({ email }) => demo.loginDemo(email),
        signUpWithPassword: async ({
          full_name,
          username,
          email,
          referral_code,
        }) => {
          const res = demo.signUpDemo({
            full_name,
            username,
            email,
            referral_code,
          });
          return { ...res, needsEmailVerification: false };
        },
        loginWithGoogle: async () => {
          demo.loginDemo("alex_dev");
          return { ok: true };
        },
        logout: async () => {
          demo.logoutDemo();
        },
        switchDemoUser: (id) => demo.switchDemoUser(id),
        resetDemoData: () => demo.resetDemo(),
        activateDemoPro: () => demo.activateProDemo(),
      };
    }

    // LIVE PRODUCTION MODE (Strictly Supabase)
    const userId = liveSnapshot.currentUser?.id ?? null;
    const followingIds = new Set(
      liveSnapshot.follows
        .filter((f) => f.follower_id === userId)
        .map((f) => f.following_id)
    );
    if (userId) followingIds.add(userId);

    return {
      mode: "live",
      loading: liveLoading,
      configurationError: env.configurationError,
      liveError,
      currentUser: liveSnapshot.currentUser,
      profiles: liveSnapshot.profiles,
      posts: liveSnapshot.posts,
      follows: liveSnapshot.follows,
      dailyActivities: liveSnapshot.dailyActivities.filter(
        (a) => a.user_id === userId
      ),
      userAchievements: liveSnapshot.userAchievements.filter(
        (ua) => ua.user_id === userId
      ),
      notifications: liveSnapshot.notifications,
      referrals: liveSnapshot.referrals,
      subscription: liveSnapshot.subscription,
      unreadNotificationsCount: liveSnapshot.notifications.filter(
        (n) => !n.is_read
      ).length,
      getFeedPosts: (tab) =>
        tab === "following"
          ? liveSnapshot.posts.filter((p) => followingIds.has(p.user_id))
          : liveSnapshot.posts,
      getLeaderboard: (scope) => buildLiveLeaderboard(liveSnapshot, scope),
      isFollowing: (targetId) =>
        Boolean(
          userId &&
            liveSnapshot.follows.some(
              (f) => f.follower_id === userId && f.following_id === targetId
            )
        ),
      refresh: refreshLive,
      submitCheckIn: async (input) => {
        const res = await liveSubmitCheckIn(input);
        if (res.ok) await refreshLive();
        return res;
      },
      toggleReaction: async (postId, type) => {
        await liveToggleReaction(postId, type);
        await refreshLive();
      },
      addComment: async (postId, content) => {
        const res = await liveAddComment(postId, content);
        if (res.ok) await refreshLive();
        return res;
      },
      editPost: async (postId, updates) => {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("posts")
          .update(updates)
          .eq("id", postId);
        if (error) return { ok: false, error: error.message };
        await refreshLive();
        return { ok: true };
      },
      deletePost: async (postId) => {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase.from("posts").delete().eq("id", postId);
        if (error) return { ok: false, error: error.message };
        await refreshLive();
        return { ok: true };
      },
      reportPost: async (postId, reason) => {
        await liveReportPost(postId, reason);
      },
      toggleFollow: async (targetUserId) => {
        await liveToggleFollow(targetUserId);
        await refreshLive();
      },
      updateProfile: async (updates) => {
        if (!userId) return { ok: false, error: "Not authenticated." };
        const supabase = getSupabaseBrowserClient();
        const safeUpdates = {
          username: updates.username,
          full_name: updates.full_name,
          bio: updates.bio,
          location: updates.location,
          github_url: updates.github_url,
          avatar_url: updates.avatar_url,
          cover_url: updates.cover_url,
          timezone: updates.timezone,
          daily_goal_minutes: updates.daily_goal_minutes,
          learning_interests: updates.learning_interests,
          skills: updates.skills,
        };
        const cleanPayload = Object.fromEntries(
          Object.entries(safeUpdates).filter(([, v]) => v !== undefined)
        );
        const { error } = await supabase
          .from("profiles")
          .update(cleanPayload)
          .eq("id", userId);
        if (error) return { ok: false, error: error.message };
        await refreshLive();
        return { ok: true };
      },
      completeOnboarding: async (updates) => {
        if (!userId) return { ok: false, error: "Not authenticated." };
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase
          .from("profiles")
          .update({ ...updates, onboarding_completed: true })
          .eq("id", userId);
        if (error) return { ok: false, error: error.message };
        await fetch("/api/referrals/qualify", { method: "POST" }).catch(
          () => undefined
        );
        await refreshLive();
        return { ok: true };
      },
      markNotificationRead: async (id) => {
        const supabase = getSupabaseBrowserClient();
        await supabase
          .from("notifications")
          .update({ is_read: true })
          .eq("id", id);
        await refreshLive();
      },
      markAllNotificationsRead: async () => {
        if (!userId) return;
        const supabase = getSupabaseBrowserClient();
        await supabase
          .from("notifications")
          .update({ is_read: true })
          .eq("user_id", userId);
        await refreshLive();
      },
      loginWithPassword: async ({ email, password }) => {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) return { ok: false, error: error.message };
        await refreshLive();
        return { ok: true };
      },
      signUpWithPassword: async ({
        full_name,
        username,
        email,
        password,
        referral_code,
      }) => {
        const supabase = getSupabaseBrowserClient();
        const origin = window.location.origin;
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${origin}/auth/callback?next=/onboarding`,
            data: {
              full_name,
              username,
              referral_code: referral_code || null,
            },
          },
        });
        if (error) return { ok: false, error: error.message };
        const needsEmailVerification = !data.session;
        if (!needsEmailVerification) await refreshLive();
        return { ok: true, needsEmailVerification };
      },
      loginWithGoogle: async () => {
        const supabase = getSupabaseBrowserClient();
        const origin = window.location.origin;
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${origin}/auth/callback?next=/onboarding`,
          },
        });
        if (error) {
          if (error.message.toLowerCase().includes("not enabled")) {
            return {
              ok: false,
              error:
                "Google OAuth is not yet enabled in Supabase Auth Providers. Use email/password or configure Google OAuth in Supabase.",
            };
          }
          return { ok: false, error: error.message };
        }
        return { ok: true };
      },
      logout: async () => {
        const supabase = getSupabaseBrowserClient();
        await supabase.auth.signOut();
        await refreshLive();
      },
      switchDemoUser: () => {},
      resetDemoData: () => {},
      activateDemoPro: () => {},
    };
  }, [
    env.mode,
    env.configurationError,
    demo,
    liveSnapshot,
    liveLoading,
    liveError,
    refreshLive,
  ]);

  return (
    <StreakGramContext.Provider value={value}>
      {children}
    </StreakGramContext.Provider>
  );
}

export function useStreakGram(): StreakGramContextValue {
  const ctx = useContext(StreakGramContext);
  if (!ctx) {
    throw new Error("useStreakGram must be used inside StreakGramProvider");
  }
  return ctx;
}
