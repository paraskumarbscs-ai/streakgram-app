-- ============================================================================
-- StreakGram — Complete Production PostgreSQL & Supabase Schema
-- Execute in Supabase SQL Editor or via Supabase CLI migrations
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES (No sensitive PII like email stored here; email stays in auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE CHECK (char_length(username) >= 3 AND username ~ '^[a-z0-9_]+$'),
  full_name TEXT NOT NULL DEFAULT 'StreakGram Learner',
  avatar_url TEXT DEFAULT '',
  cover_url TEXT DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  location TEXT,
  github_url TEXT,
  learning_interests TEXT[] NOT NULL DEFAULT ARRAY['Coding']::TEXT[],
  skills TEXT[] NOT NULL DEFAULT ARRAY['JavaScript']::TEXT[],
  timezone TEXT NOT NULL DEFAULT 'UTC',
  daily_goal_minutes INTEGER NOT NULL DEFAULT 30 CHECK (daily_goal_minutes BETWEEN 10 AND 480),
  -- Server-protected gamification fields
  current_streak INTEGER NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak INTEGER NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
  total_xp INTEGER NOT NULL DEFAULT 0 CHECK (total_xp >= 0),
  weekly_xp INTEGER NOT NULL DEFAULT 0 CHECK (weekly_xp >= 0),
  is_pro BOOLEAN NOT NULL DEFAULT FALSE,
  pro_badge TEXT,
  streak_freezes_available INTEGER NOT NULL DEFAULT 1 CHECK (streak_freezes_available >= 0),
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  last_check_in_date DATE,
  referred_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_leaderboard ON public.profiles(weekly_xp DESC, current_streak DESC);

-- 2. POSTS (Daily learning check-ins)
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('Coding', 'Study', 'Reading', 'Project Building', 'AI/ML', 'Other')),
  minutes_spent INTEGER NOT NULL CHECK (minutes_spent BETWEEN 1 AND 720),
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 3 AND 280),
  image_url TEXT,
  code_snippet TEXT,
  github_url TEXT,
  resource_url TEXT,
  xp_earned INTEGER NOT NULL DEFAULT 0 CHECK (xp_earned >= 0),
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_user_created ON public.posts(user_id, created_at DESC);

-- 3. REACTIONS (Prevent duplicate reactions per user & type)
CREATE TABLE IF NOT EXISTS public.reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('fire', 'clap', 'boost')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (post_id, user_id, type)
);

CREATE INDEX IF NOT EXISTS idx_reactions_post_id ON public.reactions(post_id);

-- 4. COMMENTS
CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(content) BETWEEN 1 AND 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comments_post_id ON public.comments(post_id, created_at ASC);

-- 5. FOLLOWS (Prevent self-follows & duplicates)
CREATE TABLE IF NOT EXISTS public.follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (follower_id, following_id),
  CHECK (follower_id <> following_id)
);

CREATE INDEX IF NOT EXISTS idx_follows_follower ON public.follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON public.follows(following_id);

-- 6. DAILY ACTIVITIES (Heatmap & timezone-aware daily aggregation)
CREATE TABLE IF NOT EXISTS public.daily_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  activity_date DATE NOT NULL,
  minutes_spent INTEGER NOT NULL DEFAULT 0 CHECK (minutes_spent >= 0),
  check_ins_count INTEGER NOT NULL DEFAULT 0 CHECK (check_ins_count >= 0),
  xp_earned INTEGER NOT NULL DEFAULT 0 CHECK (xp_earned >= 0),
  categories TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  freeze_used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, activity_date)
);

CREATE INDEX IF NOT EXISTS idx_daily_activities_user_date ON public.daily_activities(user_id, activity_date DESC);

-- 7. XP TRANSACTIONS (Immutable audit log with idempotency key)
CREATE TABLE IF NOT EXISTS public.xp_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL CHECK (amount > 0),
  reason TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_xp_transactions_user ON public.xp_transactions(user_id, created_at DESC);

-- 8. ACHIEVEMENTS CATALOG
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Award',
  xp_reward INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL,
  threshold INTEGER NOT NULL DEFAULT 1,
  pro_only BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. USER ACHIEVEMENTS
CREATE TABLE IF NOT EXISTS public.user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  achievement_id UUID NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS idx_user_achievements_user ON public.user_achievements(user_id);

-- 10. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('follow', 'reaction', 'comment', 'leaderboard', 'achievement', 'streak_freeze', 'referral')),
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  link_url TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications(user_id, is_read, created_at DESC);

-- 11. REFERRALS (Self-referral blocked at DB & server level)
CREATE TABLE IF NOT EXISTS public.referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  referred_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'qualified')),
  xp_awarded INTEGER NOT NULL DEFAULT 0 CHECK (xp_awarded >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  qualified_at TIMESTAMPTZ,
  CHECK (referrer_id <> referred_id)
);

-- 12. SUBSCRIPTIONS (StreakGram Pro)
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro_monthly')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'demo')),
  provider TEXT NOT NULL DEFAULT 'demo' CHECK (provider IN ('demo', 'stripe', 'lemonsqueezy')),
  provider_customer_id TEXT,
  provider_subscription_id TEXT,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. STREAK FREEZES
CREATE TABLE IF NOT EXISTS public.streak_freezes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  used_for_date DATE,
  source TEXT NOT NULL DEFAULT 'starter' CHECK (source IN ('starter', 'pro_monthly', 'milestone')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  used_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_streak_freezes_user_unused ON public.streak_freezes(user_id) WHERE used_for_date IS NULL;

-- 14. POST REPORTS (Moderation)
CREATE TABLE IF NOT EXISTS public.post_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK (char_length(reason) BETWEEN 5 AND 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- TRIGGERS & SECURITY FUNCTIONS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_posts_updated_at ON public.posts;
CREATE TRIGGER trg_posts_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_daily_activities_updated_at ON public.daily_activities;
CREATE TRIGGER trg_daily_activities_updated_at
  BEFORE UPDATE ON public.daily_activities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_subscriptions_updated_at ON public.subscriptions;
CREATE TRIGGER trg_subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Prevent direct client-side mutation of server-owned gamification & billing fields
CREATE OR REPLACE FUNCTION public.protect_profile_gamification_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF current_user = 'authenticated' THEN
    NEW.current_streak := OLD.current_streak;
    NEW.longest_streak := OLD.longest_streak;
    NEW.total_xp := OLD.total_xp;
    NEW.weekly_xp := OLD.weekly_xp;
    NEW.is_pro := OLD.is_pro;
    NEW.pro_badge := OLD.pro_badge;
    NEW.streak_freezes_available := OLD.streak_freezes_available;
    NEW.last_check_in_date := OLD.last_check_in_date;
    NEW.referred_by := OLD.referred_by;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_gamification ON public.profiles;
CREATE TRIGGER trg_protect_profile_gamification
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_gamification_columns();

-- Automatic profile & starter freeze creation when a user registers via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_raw_username TEXT;
  v_username TEXT;
  v_full_name TEXT;
  v_ref_code TEXT;
  v_referrer_id UUID;
BEGIN
  v_raw_username := LOWER(REGEXP_REPLACE(
    COALESCE(NEW.raw_user_meta_data->>'username', SPLIT_PART(NEW.email, '@', 1), 'learner'),
    '[^a-z0-9_]',
    '',
    'g'
  ));
  IF char_length(v_raw_username) < 3 THEN
    v_raw_username := 'learner_' || SUBSTR(REPLACE(NEW.id::TEXT, '-', ''), 1, 6);
  END IF;

  v_username := LEFT(v_raw_username, 20);
  IF EXISTS (SELECT 1 FROM public.profiles WHERE username = v_username) THEN
    v_username := LEFT(v_raw_username, 15) || '_' || SUBSTR(REPLACE(NEW.id::TEXT, '-', ''), 1, 4);
  END IF;

  v_full_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data->>'name'), ''),
    v_username
  );

  v_ref_code := LOWER(NULLIF(TRIM(NEW.raw_user_meta_data->>'referral_code'), ''));
  IF v_ref_code IS NOT NULL THEN
    SELECT id INTO v_referrer_id FROM public.profiles WHERE username = v_ref_code LIMIT 1;
    IF v_referrer_id = NEW.id THEN
      v_referrer_id := NULL;
    END IF;
  END IF;

  INSERT INTO public.profiles (
    id, username, full_name, avatar_url, referred_by
  ) VALUES (
    NEW.id,
    v_username,
    v_full_name,
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
    v_referrer_id
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.streak_freezes (user_id, source)
  VALUES (NEW.id, 'starter');

  INSERT INTO public.subscriptions (user_id, plan, status, provider)
  VALUES (NEW.id, 'free', 'active', 'demo')
  ON CONFLICT (user_id) DO NOTHING;

  IF v_referrer_id IS NOT NULL THEN
    INSERT INTO public.referrals (referrer_id, referred_id, status)
    VALUES (v_referrer_id, NEW.id, 'pending')
    ON CONFLICT (referred_id) DO NOTHING;
  END IF;

  INSERT INTO public.notifications (user_id, type, title, body, link_url)
  VALUES (
    NEW.id,
    'achievement',
    'Welcome to StreakGram!',
    'Complete onboarding and log your first daily check-in to start building consistency.',
    '/check-in'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xp_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streak_freezes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_reports ENABLE ROW LEVEL SECURITY;

-- Profiles
DROP POLICY IF EXISTS "Public profiles are readable" ON public.profiles;
CREATE POLICY "Public profiles are readable"
  ON public.profiles FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Posts
DROP POLICY IF EXISTS "Public posts or own posts are readable" ON public.posts;
CREATE POLICY "Public posts or own posts are readable"
  ON public.posts FOR SELECT
  USING (is_public = TRUE OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Authenticated users insert own posts" ON public.posts;
CREATE POLICY "Authenticated users insert own posts"
  ON public.posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own posts" ON public.posts;
CREATE POLICY "Users update own posts"
  ON public.posts FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own posts" ON public.posts;
CREATE POLICY "Users delete own posts"
  ON public.posts FOR DELETE
  USING (auth.uid() = user_id);

-- Reactions
DROP POLICY IF EXISTS "Reactions are readable" ON public.reactions;
CREATE POLICY "Reactions are readable"
  ON public.reactions FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Users insert own reactions" ON public.reactions;
CREATE POLICY "Users insert own reactions"
  ON public.reactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own reactions" ON public.reactions;
CREATE POLICY "Users delete own reactions"
  ON public.reactions FOR DELETE
  USING (auth.uid() = user_id);

-- Comments
DROP POLICY IF EXISTS "Comments are readable" ON public.comments;
CREATE POLICY "Comments are readable"
  ON public.comments FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Users insert own comments" ON public.comments;
CREATE POLICY "Users insert own comments"
  ON public.comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own comments" ON public.comments;
CREATE POLICY "Users delete own comments"
  ON public.comments FOR DELETE
  USING (auth.uid() = user_id);

-- Follows
DROP POLICY IF EXISTS "Follows are readable" ON public.follows;
CREATE POLICY "Follows are readable"
  ON public.follows FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Users follow others" ON public.follows;
CREATE POLICY "Users follow others"
  ON public.follows FOR INSERT
  WITH CHECK (auth.uid() = follower_id AND follower_id <> following_id);

DROP POLICY IF EXISTS "Users unfollow others" ON public.follows;
CREATE POLICY "Users unfollow others"
  ON public.follows FOR DELETE
  USING (auth.uid() = follower_id);

-- Daily Activities (private to owner; public summaries stay on profiles/posts)
DROP POLICY IF EXISTS "Users read own daily activities" ON public.daily_activities;
CREATE POLICY "Users read own daily activities"
  ON public.daily_activities FOR SELECT
  USING (auth.uid() = user_id);

-- XP Transactions (private & server-written only)
DROP POLICY IF EXISTS "Users read own XP transactions" ON public.xp_transactions;
CREATE POLICY "Users read own XP transactions"
  ON public.xp_transactions FOR SELECT
  USING (auth.uid() = user_id);

-- Achievements
DROP POLICY IF EXISTS "Achievements catalog is public" ON public.achievements;
CREATE POLICY "Achievements catalog is public"
  ON public.achievements FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "User achievements are readable" ON public.user_achievements;
CREATE POLICY "User achievements are readable"
  ON public.user_achievements FOR SELECT
  USING (TRUE);

-- Notifications
DROP POLICY IF EXISTS "Users read own notifications" ON public.notifications;
CREATE POLICY "Users read own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users mark own notifications read" ON public.notifications;
CREATE POLICY "Users mark own notifications read"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Referrals
DROP POLICY IF EXISTS "Users read own referrals" ON public.referrals;
CREATE POLICY "Users read own referrals"
  ON public.referrals FOR SELECT
  USING (auth.uid() = referrer_id OR auth.uid() = referred_id);

-- Subscriptions
DROP POLICY IF EXISTS "Users read own subscription" ON public.subscriptions;
CREATE POLICY "Users read own subscription"
  ON public.subscriptions FOR SELECT
  USING (auth.uid() = user_id);

-- Streak Freezes
DROP POLICY IF EXISTS "Users read own streak freezes" ON public.streak_freezes;
CREATE POLICY "Users read own streak freezes"
  ON public.streak_freezes FOR SELECT
  USING (auth.uid() = user_id);

-- Reports
DROP POLICY IF EXISTS "Users create own reports" ON public.post_reports;
CREATE POLICY "Users create own reports"
  ON public.post_reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

DROP POLICY IF EXISTS "Users read own reports" ON public.post_reports;
CREATE POLICY "Users read own reports"
  ON public.post_reports FOR SELECT
  USING (auth.uid() = reporter_id);

-- ============================================================================
-- REALTIME & STORAGE BUCKETS
-- ============================================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.posts;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END IF;
END $$;

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('avatars', 'avatars', TRUE),
  ('covers', 'covers', TRUE),
  ('post-images', 'post-images', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public storage read" ON storage.objects;
CREATE POLICY "Public storage read"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('avatars', 'covers', 'post-images'));

DROP POLICY IF EXISTS "Authenticated users upload own folder" ON storage.objects;
CREATE POLICY "Authenticated users upload own folder"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('avatars', 'covers', 'post-images')
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- ============================================================================
-- EXPLICIT ROLE PRIVILEGES (Defense-in-depth alongside RLS)
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- Public-read tables (row visibility still governed by RLS policies)
GRANT SELECT ON
  public.profiles,
  public.posts,
  public.reactions,
  public.comments,
  public.follows,
  public.achievements,
  public.user_achievements
TO anon, authenticated;

-- Private owner-only readable tables
GRANT SELECT ON
  public.daily_activities,
  public.xp_transactions,
  public.notifications,
  public.referrals,
  public.subscriptions,
  public.streak_freezes,
  public.post_reports
TO authenticated;

-- Authenticated write privileges (row ownership enforced by RLS + gamification trigger)
GRANT UPDATE ON public.profiles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.posts, public.comments TO authenticated;
GRANT INSERT, DELETE ON public.reactions, public.follows TO authenticated;
GRANT UPDATE (is_read) ON public.notifications TO authenticated;
GRANT INSERT ON public.post_reports TO authenticated;

