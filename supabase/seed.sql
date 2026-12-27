-- ============================================================================
-- StreakGram — Production Seed Script
-- Run AFTER supabase/schema.sql
-- ============================================================================

INSERT INTO public.achievements (slug, title, description, icon, xp_reward, category, threshold, pro_only)
VALUES
  ('first_checkin', 'First Check-In', 'Logged your first learning check-in on StreakGram.', 'Sparkles', 25, 'consistency', 1, FALSE),
  ('streak_3', '3-Day Streak', 'Maintained a 3-day consecutive learning streak.', 'Flame', 40, 'streak', 3, FALSE),
  ('streak_7', '7-Day Streak', 'Completed a full 7-day learning week without breaking.', 'Zap', 100, 'streak', 7, FALSE),
  ('streak_30', '30-Day Streak', 'Built an unstoppable 30-day daily learning habit.', 'Trophy', 300, 'streak', 30, FALSE),
  ('streak_100', '100-Day Streak', 'Joined the elite 100-day century learning club.', 'Crown', 1000, 'streak', 100, FALSE),
  ('xp_1000', 'First 1,000 XP', 'Earned 1,000 total XP through daily learning consistency.', 'Award', 100, 'xp', 1000, FALSE),
  ('coding_master', 'Coding Master', 'Logged 600+ minutes in Coding, Project Building, or AI/ML.', 'Code2', 150, 'coding', 600, FALSE),
  ('consistency_champion', 'Consistency Champion', 'Recorded active learning on at least 14 days in 30 days.', 'Target', 200, 'consistency', 14, FALSE),
  ('pro_pioneer', 'Pro Pioneer', 'Unlocked StreakGram Pro exclusive supporter milestone.', 'Gem', 50, 'pro', 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  icon = EXCLUDED.icon,
  xp_reward = EXCLUDED.xp_reward,
  category = EXCLUDED.category,
  threshold = EXCLUDED.threshold,
  pro_only = EXCLUDED.pro_only;

-- Optional: After creating real auth users in Supabase Auth (or via /signup),
-- you can boost or test sample data with service-role SQL if desired.
