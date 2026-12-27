"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  Check,
  Crown,
  Flame,
  Globe,
  MapPin,
  Pencil,
  Share2,
  Snowflake,
  Sparkles,
  Trophy,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { Profile } from "@/lib/data/types";
import { useStreakGram } from "@/lib/data/provider";
import { ACHIEVEMENTS_CATALOG } from "@/lib/engine/xp-engine";
import { profileEditSchema } from "@/lib/validation/schemas";
import { Avatar } from "@/components/ui/Avatar";
import { ContributionHeatmap } from "@/components/streak/ContributionHeatmap";
import { PostCard } from "@/components/feed/PostCard";
import { ReferralCard } from "@/components/referral/ReferralCard";
import { GitHubIcon } from "@/components/ui/GitHubIcon";

export function ProfileView({ profile }: { profile: Profile }) {
  const {
    currentUser,
    posts,
    dailyActivities,
    userAchievements,
    isFollowing,
    toggleFollow,
    updateProfile,
  } = useStreakGram();

  const isOwnProfile = Boolean(currentUser && currentUser.id === profile.id);
  const following = isFollowing(profile.id);

  const [editOpen, setEditOpen] = useState(false);
  const [fullName, setFullName] = useState(profile.full_name);
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio);
  const [location, setLocation] = useState(profile.location || "");
  const [githubUrl, setGithubUrl] = useState(profile.github_url || "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || "");
  const [coverUrl, setCoverUrl] = useState(profile.cover_url || "");
  const [timezone, setTimezone] = useState(profile.timezone || "UTC");
  const [dailyGoal, setDailyGoal] = useState(profile.daily_goal_minutes || 30);
  const [interestsInput, setInterestsInput] = useState(
    profile.learning_interests.join(", ")
  );
  const [skillsInput, setSkillsInput] = useState(profile.skills.join(", "));
  const [saving, setSaving] = useState(false);

  const userPosts = useMemo(
    () => posts.filter((p) => p.user_id === profile.id),
    [posts, profile.id]
  );

  // Build activity list from dailyActivities if own profile, or derive from user's public posts for public visitors
  const heatmapActivities = useMemo(() => {
    if (isOwnProfile && dailyActivities.length > 0) return dailyActivities;
    return userPosts.map((p) => ({
      id: p.id,
      user_id: p.user_id,
      activity_date: p.created_at.slice(0, 10),
      minutes_spent: p.minutes_spent,
      check_ins_count: 1,
      xp_earned: p.xp_earned,
      categories: [p.category],
      freeze_used: false,
      created_at: p.created_at,
      updated_at: p.updated_at,
    }));
  }, [isOwnProfile, dailyActivities, userPosts]);

  const unlockedSet = useMemo(() => {
    if (isOwnProfile) {
      return new Set(userAchievements.map((ua) => ua.achievement_id));
    }
    const derived = new Set<string>();
    if (userPosts.length > 0 || profile.total_xp > 0) derived.add("ach_first_checkin");
    if (profile.longest_streak >= 3) derived.add("ach_streak_3");
    if (profile.longest_streak >= 7) derived.add("ach_streak_7");
    if (profile.longest_streak >= 30) derived.add("ach_streak_30");
    if (profile.longest_streak >= 100) derived.add("ach_streak_100");
    if (profile.total_xp >= 1000) derived.add("ach_xp_1000");
    if (profile.is_pro) derived.add("ach_pro_pioneer");
    return derived;
  }, [isOwnProfile, userAchievements, userPosts.length, profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const learning_interests = interestsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const skills = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const parsed = profileEditSchema.safeParse({
      username,
      full_name: fullName,
      bio,
      location: location || null,
      github_url: githubUrl || null,
      avatar_url: avatarUrl || null,
      cover_url: coverUrl || null,
      timezone,
      daily_goal_minutes: dailyGoal,
      learning_interests,
      skills,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Check profile inputs.");
      return;
    }

    setSaving(true);
    const res = await updateProfile({
      ...parsed.data,
      avatar_url: parsed.data.avatar_url || profile.avatar_url,
      cover_url: parsed.data.cover_url || profile.cover_url,
    });
    setSaving(false);

    if (!res.ok) {
      toast.error(res.error || "Could not update profile.");
      return;
    }

    toast.success("Profile updated!");
    setEditOpen(false);
  };

  const handleShareProfile = async () => {
    const url = `${window.location.origin}/profile/${profile.username}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Public profile link copied!");
    } catch {
      toast.info(url);
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Hero Card */}
      <section className="sg-surface overflow-hidden rounded-2xl">
        {/* Cover Image */}
        <div className="relative h-36 sm:h-48 w-full bg-gradient-to-r from-violet-900 via-indigo-900 to-blue-900">
          {profile.cover_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.cover_url}
              alt="Profile cover"
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>

        <div className="px-5 pb-6">
          <div className="flex flex-wrap items-end justify-between gap-4 -mt-12 relative z-10">
            <div className="flex items-end gap-4">
              <Avatar
                src={profile.avatar_url}
                name={profile.full_name}
                size="xl"
                isPro={profile.is_pro}
                className="ring-4 ring-[var(--bg-surface)] rounded-full"
              />
              <div className="pt-12 sm:pt-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
                    {profile.full_name}
                  </h1>
                  {profile.is_pro && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 border border-amber-400/40 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                      <Crown className="h-3.5 w-3.5" />
                      {profile.pro_badge || "PRO"}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[var(--text-muted)]">
                  @{profile.username}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleShareProfile}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold transition"
              >
                <Share2 className="h-3.5 w-3.5" /> Share
              </button>

              {isOwnProfile ? (
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl sg-gradient px-4 py-2 text-xs font-bold text-white shadow hover:opacity-95 transition"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit Profile
                </button>
              ) : (
                currentUser && (
                  <button
                    type="button"
                    onClick={() => toggleFollow(profile.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                      following
                        ? "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                        : "sg-gradient text-white shadow"
                    }`}
                  >
                    {following ? (
                      <>
                        <UserCheck className="h-3.5 w-3.5" /> Following
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-3.5 w-3.5" /> Follow
                      </>
                    )}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Bio & Meta */}
          <p className="mt-4 text-sm text-[var(--text-secondary)] leading-relaxed max-w-2xl">
            {profile.bio || "Building daily learning streaks on StreakGram."}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
            {profile.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {profile.location}
              </span>
            )}
            {profile.github_url && (
              <a
                href={profile.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-violet-400 hover:underline"
              >
                <GitHubIcon className="h-3.5 w-3.5" /> GitHub
              </a>
            )}
            <span className="inline-flex items-center gap-1">
              <Globe className="h-3.5 w-3.5" /> {profile.timezone}
            </span>
            <span className="inline-flex items-center gap-1 text-sky-400">
              <Snowflake className="h-3.5 w-3.5" /> {profile.streak_freezes_available} Freeze(s)
            </span>
          </div>

          {/* Key Stats Grid */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
              <div className="text-[11px] text-[var(--text-muted)]">Current Streak</div>
              <div className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-orange-400">
                <Flame className="h-4.5 w-4.5 fill-orange-400" />
                {profile.current_streak}d
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
              <div className="text-[11px] text-[var(--text-muted)]">Longest Streak</div>
              <div className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-amber-400">
                <Trophy className="h-4 w-4" />
                {profile.longest_streak}d
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
              <div className="text-[11px] text-[var(--text-muted)]">Total XP</div>
              <div className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-violet-400">
                <Sparkles className="h-4 w-4" />
                {profile.total_xp.toLocaleString()}
              </div>
            </div>
            <Link
              href={isOwnProfile ? "/followers" : `/profile/${profile.username}`}
              className="rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] p-3 transition"
            >
              <div className="text-[11px] text-[var(--text-muted)]">Followers</div>
              <div className="mt-1 text-lg font-extrabold">
                {profile.followers_count ?? 0}
              </div>
            </Link>
            <Link
              href={isOwnProfile ? "/following" : `/profile/${profile.username}`}
              className="rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] p-3 transition"
            >
              <div className="text-[11px] text-[var(--text-muted)]">Following</div>
              <div className="mt-1 text-lg font-extrabold">
                {profile.following_count ?? 0}
              </div>
            </Link>
          </div>

          {/* Interests & Skills */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Learning Interests
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {profile.learning_interests.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-violet-500/15 border border-violet-500/30 px-2.5 py-0.5 text-xs font-medium text-violet-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Skills & Stack
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-blue-500/15 border border-blue-500/30 px-2.5 py-0.5 text-xs font-medium text-blue-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto sg-surface rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Edit Profile</h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    Username (unique)
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase())}
                    required
                    className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  Bio
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={2}
                  maxLength={220}
                  className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City, Country"
                    className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    GitHub Profile URL
                  </label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username"
                    className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    Avatar Image URL
                  </label>
                  <input
                    type="url"
                    value={avatarUrl.startsWith("data:") ? "" : avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    Cover Image URL
                  </label>
                  <input
                    type="url"
                    value={coverUrl.startsWith("data:") ? "" : coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    Timezone (IANA)
                  </label>
                  <input
                    type="text"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    Daily Goal (minutes)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={480}
                    value={dailyGoal}
                    onChange={(e) => setDailyGoal(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  Learning Interests (comma separated)
                </label>
                <input
                  type="text"
                  value={interestsInput}
                  onChange={(e) => setInterestsInput(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  Skills (comma separated)
                </label>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl sg-gradient px-5 py-2 text-xs font-bold text-white"
                >
                  <Check className="h-3.5 w-3.5" />
                  {saving ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contribution Heatmap */}
      <ContributionHeatmap
        activities={heatmapActivities}
        timezone={profile.timezone}
      />

      {/* Achievements Showcase */}
      <section className="sg-surface rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-400" />
            Achievements ({unlockedSet.size}/{ACHIEVEMENTS_CATALOG.length})
          </h2>
          <Link
            href="/achievements"
            className="text-xs font-semibold text-violet-400 hover:underline"
          >
            View all badges
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {ACHIEVEMENTS_CATALOG.slice(0, 6).map((ach) => {
            const unlocked = unlockedSet.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-3 transition ${
                  unlocked
                    ? "bg-violet-500/10 border-violet-500/35"
                    : "bg-[var(--bg-elevated)] border-[var(--border-subtle)] opacity-55"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold truncate">{ach.title}</span>
                  <span className="text-[10px] font-semibold text-amber-400">
                    +{ach.xp_reward}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-muted)] line-clamp-2">
                  {ach.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {isOwnProfile && <ReferralCard />}

      {/* User's Check-In Posts */}
      <section className="space-y-4">
        <h2 className="text-base font-bold">
          Learning Check-Ins ({userPosts.length})
        </h2>
        {userPosts.length === 0 ? (
          <div className="sg-surface rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm text-[var(--text-secondary)]">
              No check-ins published yet.
            </p>
            {isOwnProfile && (
              <Link
                href="/check-in"
                className="inline-flex items-center gap-1.5 rounded-xl sg-gradient px-4 py-2 text-xs font-bold text-white"
              >
                Log First Check-In
              </Link>
            )}
          </div>
        ) : (
          userPosts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </section>
    </div>
  );
}
