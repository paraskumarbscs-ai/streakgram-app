# StreakGram — Project Structure

```text
streakgram-app/
├── public/
│   ├── icons/
│   │   ├── apple-touch-icon.png
│   │   ├── icon-192x192.png
│   │   ├── icon-512x512.png
│   │   └── streakgram-logo.svg
│   ├── offline.html                 # PWA offline fallback screen
│   └── sw.js                        # Safe static-only service worker (excludes /api and /auth)
├── src/
│   ├── proxy.ts                     # Next.js 16 Proxy: refreshes Supabase session & guards live protected routes
│   ├── app/
│   │   ├── layout.tsx               # Root layout, dark-first theme, PWA metadata & AppProviders
│   │   ├── globals.css              # Design tokens, dark/light variables & Pro accent palettes
│   │   ├── manifest.ts              # Dynamic Web App Manifest
│   │   ├── loading.tsx              # App-level loading skeleton
│   │   ├── error.tsx                # App-level error boundary
│   │   ├── not-found.tsx            # Custom 404 page
│   │   ├── page.tsx                 # / — Home Dashboard
│   │   ├── login/page.tsx           # /login — Email, Google OAuth, Demo quick-login
│   │   ├── signup/page.tsx          # /signup — Registration + ?ref= referral capture
│   │   ├── forgot-password/page.tsx # /forgot-password — Recovery request
│   │   ├── reset-password/page.tsx  # /reset-password — Password update
│   │   ├── onboarding/page.tsx      # /onboarding — Username, timezone, daily goal, interests & skills
│   │   ├── feed/page.tsx            # /feed — Following | Explore tabs, category filter, pagination
│   │   ├── explore/page.tsx         # /explore — Discovery of learners and public posts
│   │   ├── leaderboard/page.tsx     # /leaderboard — Global | Friends Top 3 podium & standings
│   │   ├── profile/page.tsx         # /profile — Current user's profile
│   │   ├── profile/[username]/page.tsx # /profile/[username] — Public learner profile
│   │   ├── check-in/page.tsx        # /check-in — Daily progress logger + XP breakdown + confetti
│   │   ├── notifications/page.tsx   # /notifications — Realtime & categorized alerts
│   │   ├── followers/page.tsx       # /followers — Followers list
│   │   ├── following/page.tsx       # /following — Following list
│   │   ├── search/page.tsx          # /search — User search & skill filters
│   │   ├── achievements/page.tsx    # /achievements — Badges gallery & milestone progress bars
│   │   ├── analytics/page.tsx       # /analytics — Recharts charts, heatmap & AI Learning Assistant
│   │   ├── pro/page.tsx             # /pro — StreakGram Pro ($4.99/mo) & checkout abstraction
│   │   ├── settings/page.tsx        # /settings — Theme, timezone, goal, referrals, JSON export
│   │   ├── privacy/page.tsx         # /privacy — Privacy Policy
│   │   ├── terms/page.tsx           # /terms — Terms of Service
│   │   ├── auth/callback/route.ts   # OAuth / Email confirmation code exchange
│   │   └── api/
│   │       ├── health/route.ts      # Diagnostic mode & provider status
│   │       ├── check-ins/route.ts   # Authenticated server-side Live Mode check-in & streak processor
│   │       ├── reactions/route.ts   # Toggle reactions
│   │       ├── comments/route.ts    # Create comments
│   │       ├── follows/route.ts     # Toggle follow/unfollow
│   │       ├── reports/route.ts     # Content moderation reports
│   │       ├── referrals/qualify/route.ts # Server-side +100 XP referral validation
│   │       ├── ai/insights/route.ts # AI Coach (OpenAI/Gemini server-side + deterministic fallback)
│   │       └── pro/checkout/route.ts # Stripe/LemonSqueezy checkout abstraction + transparent demo notice
│   ├── components/
│   │   ├── providers/AppProviders.tsx
│   │   ├── layout/AppShell.tsx      # Left sidebar, right sidebar, mobile bottom nav & mode banner
│   │   ├── ui/Avatar.tsx
│   │   ├── ui/GitHubIcon.tsx
│   │   ├── streak/ContributionHeatmap.tsx
│   │   ├── feed/PostCard.tsx
│   │   ├── check-in/CheckInForm.tsx
│   │   ├── profile/ProfileView.tsx
│   │   └── referral/ReferralCard.tsx
│   └── lib/
│       ├── config/env.ts            # Explicit Demo vs Live mode resolution (never silently switches)
│       ├── utils.ts
│       ├── ai/insights-engine.ts    # Deterministic AI Coach fallback
│       ├── engine/
│       │   ├── streak-engine.ts     # Timezone-aware UTC calendar math, freezes, 30-day heatmap
│       │   └── xp-engine.ts         # Idempotent XP rules & achievement evaluation
│       ├── validation/schemas.ts    # Zod validation schemas
│       ├── supabase/
│       │   ├── client.ts
│       │   ├── server.ts
│       │   └── admin.ts
│       └── data/
│           ├── types.ts
│           ├── demo-seed.ts         # Realistic learners, posts, 30-day history, notifications
│           ├── demo-store.ts        # LocalStorage Zustand Demo Mode store
│           ├── supabase-repository.ts # Pure Live Mode Supabase query & API layer
│           └── provider.tsx         # Unified StreakGramProvider & ThemeProvider
├── supabase/
│   ├── schema.sql                   # 14 tables, indexes, triggers, RLS policies, storage buckets
│   └── seed.sql                     # Achievements catalog seed
├── tests/
│   ├── unit/
│   │   ├── streak-xp-engine.test.ts
│   │   ├── validation-ai.test.ts
│   │   └── demo-store-integration.test.ts
│   └── e2e/
│       └── streakgram.spec.ts       # Playwright desktop & mobile E2E suite
├── .env.example
├── DEPLOYMENT.md
├── TESTING.md
├── README.md
├── next.config.ts
├── vitest.config.ts
└── playwright.config.ts
```
