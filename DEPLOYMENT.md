# StreakGram — Production Deployment Guide

## Architecture Overview
- **Source Control**: GitHub
- **Frontend & Serverless Routes**: Vercel (Next.js App Router)
- **Database, Auth, Storage & Realtime**: Supabase (PostgreSQL + RLS)

---

## 1. Supabase Production Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase project dashboard.
3. Run the full contents of [`supabase/schema.sql`](./supabase/schema.sql) to create:
   - All 14 tables (`profiles`, `posts`, `reactions`, `comments`, `follows`, `daily_activities`, `xp_transactions`, `achievements`, `user_achievements`, `notifications`, `referrals`, `subscriptions`, `streak_freezes`, `post_reports`)
   - Indexes, triggers (`handle_new_user`, `protect_profile_gamification_columns`, `set_updated_at`)
   - Row Level Security (RLS) policies
   - Realtime publications (`posts`, `notifications`)
   - Public storage buckets (`avatars`, `covers`, `post-images`)
4. Run [`supabase/seed.sql`](./supabase/seed.sql) to seed the 9 achievement milestones.
5. Under **Authentication → URL Configuration**:
   - Set **Site URL** to your production URL (e.g., `https://streakgram-app.vercel.app`)
   - Add Redirect URLs:
     - `http://localhost:3000/auth/callback`
     - `http://localhost:3000/reset-password`
     - `https://your-domain.vercel.app/auth/callback`
     - `https://your-domain.vercel.app/reset-password`

### Google OAuth Setup
1. In **Google Cloud Console**, create an OAuth 2.0 Web Client ID.
2. Add the authorized redirect URI from Supabase (**Authentication → Providers → Google**, e.g. `https://<project-ref>.supabase.co/auth/v1/callback`).
3. Paste the Client ID and Client Secret into Supabase **Authentication → Providers → Google** and enable it.

---

## 2. Vercel Deployment

1. Import the GitHub repository into Vercel (or deploy with `vercel --prod`).
2. Configure Environment Variables in Vercel Project Settings:
   - `NEXT_PUBLIC_APP_NAME=StreakGram`
   - `NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app`
   - `NEXT_PUBLIC_APP_MODE=live` *(or `demo` if launching an interactive no-auth demo)*
   - `NEXT_PUBLIC_SUPABASE_URL=<your-supabase-project-url>`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>`
   - `SUPABASE_SERVICE_ROLE_KEY=<your-supabase-service-role-key>` *(Server-only, never expose with `NEXT_PUBLIC_`)*
   - Optional AI: `OPENAI_API_KEY` or `GEMINI_API_KEY`
   - Optional Payments: `PAYMENT_PROVIDER=stripe` + `STRIPE_SECRET_KEY` + `STRIPE_PRO_PRICE_ID` (or `lemonsqueezy` credentials)
3. Deploy and verify `GET /api/health`.

---

## 3. Updating the Deployed Application

```powershell
git add .
git commit -m "Describe your update"
git push origin main
```
Vercel automatically rebuilds and deploys on every push to `main`.
