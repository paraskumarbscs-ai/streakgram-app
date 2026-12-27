# StreakGram — Testing & QA Guide

## Test Suite Overview

StreakGram uses **Vitest** for unit & integration tests and **Playwright** for end-to-end desktop and mobile browser testing, alongside **TypeScript** (`tsc --noEmit`), **ESLint** (`npm run lint`), and **Next.js Production Build** (`npm run build`).

## Commands

```powershell
# TypeScript type-checking
npx tsc --noEmit

# ESLint checks
npm run lint

# Vitest unit & integration tests
npm run test:unit

# Production build check
npm run build

# Playwright end-to-end tests (run against local dev/start server)
npm run test:e2e
```

## Covered Test Scenarios

### 1. Streak & XP Engine Unit Tests (`tests/unit/streak-xp-engine.test.ts`)
- UTC timestamp to user timezone calendar conversion (`UTC`, `Asia/Tokyo`, `America/New_York`).
- DST-safe calendar arithmetic across month/year boundaries.
- Consecutive calendar-day streak increments and same-day check-in idempotency.
- Automatic Streak Freeze consumption for missed days vs. streak reset when freezes = 0.
- 30-day contribution heatmap construction.
- Daily XP caps, category bonuses, daily goal bonuses, and duplicate daily XP prevention.
- Achievement unlock evaluation (`streak_7`, `xp_1000`, `coding_master`, etc.).

### 2. Validation & AI Fallback Tests (`tests/unit/validation-ai.test.ts`)
- Zod enforcement of 280-character progress limits and URL validation.
- Username regex validation (`^[a-z0-9_]+$`).
- Deterministic AI Learning Assistant weekly summary & recommendations generation.

### 3. Demo Store Integration Tests (`tests/unit/demo-store-integration.test.ts`)
- Referral signup (`?ref=alex_dev`), onboarding qualification (+100 XP to referrer).
- Check-in creation, streak advancement, XP award.
- Reaction toggle deduplication, comments, and Demo Pro activation.

### 4. Playwright E2E Tests (`tests/e2e/streakgram.spec.ts`)
- Desktop Chrome (`1280x720`) and Mobile Pixel 5 (`393x851`) verification.
- Demo Mode banner visibility & local persistence across reloads.
- Daily check-in submission, streak progression, and social feed display.
- Following/Explore tabs, reactions, user search, leaderboard, analytics, achievements, Pro, legal pages, and 404 handling.
- Referral URL query capture (`/signup?ref=alex_dev`).
