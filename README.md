# StreakGram

**Build Consistency. Share Progress. Grow Together.**

- **Live Production App**: [https://streakgram-app.vercel.app](https://streakgram-app.vercel.app)
- **GitHub Repository**: [https://github.com/paraskumarbscs-ai/streakgram-app](https://github.com/paraskumarbscs-ai/streakgram-app)

StreakGram is a production-ready social learning and productivity platform that combines Duolingo-style daily streaks and XP gamification, Instagram-style progress feeds, GitHub-style 30-day contribution heatmaps, Discord-style community accountability, competitive weekly leaderboards, and AI-powered learning insights.

---

## Key Features

- **Dual Architecture (Demo Mode & Live Production Mode)**
  - **Demo Mode**: Works immediately with zero external credentials, persisted locally in `localStorage` with realistic mock users, sample check-ins, reactions, comments, followers, notifications, and leaderboard data. Includes a visible `DEMO MODE` header indicator, account switcher, and one-click reset.
  - **Live Production Mode**: Backed by Supabase Authentication, PostgreSQL with strict Row Level Security (RLS), Supabase Storage, and Realtime subscriptions. Never silently falls back between modes.
- **Timezone-Aware Streak & XP Engine**
  - Stores timestamps in UTC and evaluates calendar-day check-ins in the user's selected IANA timezone.
  - Prevents duplicate daily XP awards and duplicate streak increments.
  - Automatic **Streak Freeze** protection bridges missed days when freezes are available.
  - Awards balanced XP for daily check-ins (+20 XP), category focus (+5 to +15 XP), daily goal completion (+15 XP), 7-day weekly consistency (+50 XP), and qualified referrals (+100 XP).
- **Rich Social Feed (`Following` | `Explore`)**
  - Log Coding, Study, Reading, Project Building, AI/ML, or Other sessions (up to 280 chars) with optional code snippets, GitHub repo URLs, learning resource URLs, and images.
  - Interactive reactions (`🔥`, `👏`, `🚀`), comments, edit/delete own posts, content reporting, share links, and pagination.
- **Leaderboards, Achievements & Referrals**
  - Weekly **Global** and **Friends** leaderboards with a Top 3 Podium design.
  - 9 milestone achievement badges (`First Check-In`, `3-Day`, `7-Day`, `30-Day`, `100-Day`, `First 1,000 XP`, `Coding Master`, `Consistency Champion`, `Pro Pioneer`).
  - Unique referral links (`/signup?ref=username`) with self-referral protection and automatic +100 XP reward upon onboarding/first check-in qualification.
- **Analytics & AI Learning Assistant**
  - Interactive Recharts visualizations (14-day focus bar chart & category donut chart) + 30-day contribution heatmap.
  - Server-side AI Coach (`OPENAI_API_KEY` or `GEMINI_API_KEY`) with a deterministic analytics fallback when no AI key is set.
- **StreakGram Pro (`$4.99/month`)**
  - Pricing comparison, Streak Freeze inventory, Pro theme palettes, and payment provider abstraction (`Stripe` / `Lemon Squeezy` / transparent Demo Checkout).
- **Installable PWA**
  - Web App Manifest, custom PNG icons, offline fallback screen, and safe static-only service worker.

---

## Technology Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React, Recharts, Canvas Confetti, Sonner, Zustand
- **Backend & Auth**: Next.js Route Handlers, Next.js Proxy (`src/proxy.ts`), Supabase (`@supabase/supabase-js`, `@supabase/ssr`), PostgreSQL with RLS, Zod validation
- **Testing**: Vitest (unit & integration), Playwright (desktop & mobile E2E)

---

## Local Development

```powershell
# 1. Install dependencies
npm install

# 2. Optional: configure environment variables
copy .env.example .env.local

# 3. Start development server (runs in Demo Mode by default)
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Connecting Supabase (Live Production Mode)

1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) followed by [`supabase/seed.sql`](./supabase/seed.sql) in the SQL Editor.
2. Set in `.env.local`:
   ```env
   NEXT_PUBLIC_APP_MODE=live
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
3. Configure Google OAuth and Redirect URLs (`/auth/callback`, `/reset-password`) in Supabase Auth settings. See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for full details.

---

## Documentation Index

- [`DEPLOYMENT.md`](./DEPLOYMENT.md) — Production setup for Supabase, Google OAuth, and Vercel
- [`TESTING.md`](./TESTING.md) — Running Vitest and Playwright verification suites
- [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md) — Complete codebase & route map
- [`supabase/schema.sql`](./supabase/schema.sql) — PostgreSQL schema, triggers, RLS, and storage policies
- [`supabase/seed.sql`](./supabase/seed.sql) — Achievements seed data
