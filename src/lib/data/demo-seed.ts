import {
  addCalendarDays,
  getLocalCalendarDate,
} from "@/lib/engine/streak-engine";
import { ACHIEVEMENTS_CATALOG } from "@/lib/engine/xp-engine";
import type {
  Comment,
  DailyActivity,
  Follow,
  Notification,
  Post,
  PostReport,
  Profile,
  Reaction,
  Referral,
  StreakFreeze,
  Subscription,
  UserAchievement,
  XpTransaction,
} from "@/lib/data/types";

export interface DemoDatabaseState {
  version: number;
  currentUserId: string | null;
  profiles: Profile[];
  posts: Post[];
  reactions: Reaction[];
  comments: Comment[];
  follows: Follow[];
  dailyActivities: DailyActivity[];
  xpTransactions: XpTransaction[];
  userAchievements: UserAchievement[];
  notifications: Notification[];
  referrals: Referral[];
  subscriptions: Subscription[];
  streakFreezes: StreakFreeze[];
  reports: PostReport[];
}

function makeAvatarSvg(initials: string, c1: string, c2: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="url(#g)"/><text x="60" y="68" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="42" font-weight="700">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeCoverSvg(c1: string, c2: string, c3: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="50%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient></defs><rect width="1200" height="320" fill="url(#bg)"/><circle cx="980" cy="70" r="180" fill="rgba(255,255,255,0.08)"/><circle cx="200" cy="280" r="160" fill="rgba(255,255,255,0.06)"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function isoHoursAgo(hoursAgo: number): string {
  return new Date(Date.now() - hoursAgo * 3_600_000).toISOString();
}

export function createInitialDemoState(): DemoDatabaseState {
  const nowIso = new Date().toISOString();
  const todayUtc = getLocalCalendarDate(new Date(), "UTC");
  const yesterdayUtc = addCalendarDays(todayUtc, -1);

  const profiles: Profile[] = [
    {
      id: "user_alex",
      username: "alex_dev",
      full_name: "Alex Rivera",
      avatar_url: makeAvatarSvg("AR", "#7c3aed", "#2563eb"),
      cover_url: makeCoverSvg("#1e1b4b", "#4c1d95", "#1d4ed8"),
      bio: "CS Junior building full-stack TypeScript & AI apps. Chasing 100-day consistency.",
      location: "Austin, TX",
      github_url: "https://github.com/alexrivera-dev",
      learning_interests: ["Full-Stack Web", "AI/ML", "System Design", "TypeScript"],
      skills: ["TypeScript", "Next.js", "Python", "PostgreSQL", "Tailwind"],
      timezone: "UTC",
      daily_goal_minutes: 45,
      current_streak: 6, // Ready for Day 7 check-in right now!
      longest_streak: 19,
      total_xp: 965,
      weekly_xp: 285,
      is_pro: false,
      pro_badge: null,
      streak_freezes_available: 1,
      onboarding_completed: true,
      last_check_in_date: yesterdayUtc,
      referred_by: null,
      created_at: isoHoursAgo(24 * 45),
      updated_at: nowIso,
    },
    {
      id: "user_priya",
      username: "priya_ml",
      full_name: "Priya Nair",
      avatar_url: makeAvatarSvg("PN", "#db2777", "#7c3aed"),
      cover_url: makeCoverSvg("#500724", "#831843", "#4c1d95"),
      bio: "ML researcher training vision transformers & sharing daily PyTorch notes.",
      location: "Bengaluru, IN",
      github_url: "https://github.com/priyanair-ml",
      learning_interests: ["Deep Learning", "PyTorch", "CUDA", "LLM Eval"],
      skills: ["Python", "PyTorch", "NumPy", "FastAPI", "Docker"],
      timezone: "UTC",
      daily_goal_minutes: 60,
      current_streak: 34,
      longest_streak: 42,
      total_xp: 3420,
      weekly_xp: 520,
      is_pro: true,
      pro_badge: "ML Architect",
      streak_freezes_available: 2,
      onboarding_completed: true,
      last_check_in_date: todayUtc,
      referred_by: null,
      created_at: isoHoursAgo(24 * 80),
      updated_at: nowIso,
    },
    {
      id: "user_marcus",
      username: "marcus_cp",
      full_name: "Marcus Chen",
      avatar_url: makeAvatarSvg("MC", "#059669", "#0284c7"),
      cover_url: makeCoverSvg("#064e3b", "#0f766e", "#0369a1"),
      bio: "Competitive programmer solving 2 graph/DP problems every single morning.",
      location: "Seattle, WA",
      github_url: "https://github.com/marcuschen-cp",
      learning_interests: ["Algorithms", "C++", "Rust", "Distributed Systems"],
      skills: ["C++", "Rust", "Go", "Algorithms", "Linux"],
      timezone: "UTC",
      daily_goal_minutes: 60,
      current_streak: 28,
      longest_streak: 28,
      total_xp: 2890,
      weekly_xp: 470,
      is_pro: true,
      pro_badge: "Grandmaster Grinder",
      streak_freezes_available: 2,
      onboarding_completed: true,
      last_check_in_date: todayUtc,
      referred_by: null,
      created_at: isoHoursAgo(24 * 60),
      updated_at: nowIso,
    },
    {
      id: "user_sara",
      username: "sara_codes",
      full_name: "Sara Al-Mansoor",
      avatar_url: makeAvatarSvg("SA", "#ea580c", "#e11d48"),
      cover_url: makeCoverSvg("#7c2d12", "#be123c", "#4338ca"),
      bio: "Java backend engineer diving into Spring Boot microservices & Kubernetes.",
      location: "Dubai, UAE",
      github_url: "https://github.com/sara-codes",
      learning_interests: ["Java", "Spring Boot", "Kafka", "Cloud Architecture"],
      skills: ["Java", "Spring Boot", "Kafka", "PostgreSQL", "Kubernetes"],
      timezone: "UTC",
      daily_goal_minutes: 45,
      current_streak: 14,
      longest_streak: 21,
      total_xp: 1840,
      weekly_xp: 410,
      is_pro: false,
      pro_badge: null,
      streak_freezes_available: 1,
      onboarding_completed: true,
      last_check_in_date: todayUtc,
      referred_by: "user_alex",
      created_at: isoHoursAgo(24 * 35),
      updated_at: nowIso,
    },
    {
      id: "user_liam",
      username: "liam_builds",
      full_name: "Liam O'Connor",
      avatar_url: makeAvatarSvg("LO", "#0284c7", "#4f46e5"),
      cover_url: makeCoverSvg("#0c4a6e", "#1e3a8a", "#312e81"),
      bio: "Self-taught web dev documenting every project shipped in public.",
      location: "Dublin, IE",
      github_url: "https://github.com/liam-builds",
      learning_interests: ["React", "UI Design", "Accessibility", "Web Perf"],
      skills: ["React", "TypeScript", "CSS", "Figma", "Playwright"],
      timezone: "UTC",
      daily_goal_minutes: 30,
      current_streak: 9,
      longest_streak: 15,
      total_xp: 1210,
      weekly_xp: 260,
      is_pro: false,
      pro_badge: null,
      streak_freezes_available: 1,
      onboarding_completed: true,
      last_check_in_date: todayUtc,
      referred_by: null,
      created_at: isoHoursAgo(24 * 25),
      updated_at: nowIso,
    },
    {
      id: "user_hana",
      username: "hana_data",
      full_name: "Hana Takahashi",
      avatar_url: makeAvatarSvg("HT", "#8b5cf6", "#06b6d4"),
      cover_url: makeCoverSvg("#3b0764", "#1e1b4b", "#0e7490"),
      bio: "Data analyst transitioning into AI engineering. Python + SQL daily.",
      location: "Tokyo, JP",
      github_url: "https://github.com/hanatakahashi",
      learning_interests: ["Python", "SQL", "LangChain", "RAG"],
      skills: ["Python", "SQL", "Pandas", "dbt", "Snowflake"],
      timezone: "UTC",
      daily_goal_minutes: 45,
      current_streak: 11,
      longest_streak: 11,
      total_xp: 1450,
      weekly_xp: 335,
      is_pro: true,
      pro_badge: "Data Explorer",
      streak_freezes_available: 2,
      onboarding_completed: true,
      last_check_in_date: todayUtc,
      referred_by: null,
      created_at: isoHoursAgo(24 * 30),
      updated_at: nowIso,
    },
    {
      id: "user_devon",
      username: "devon_sec",
      full_name: "Devon Brooks",
      avatar_url: makeAvatarSvg("DB", "#475569", "#0f172a"),
      cover_url: makeCoverSvg("#0f172a", "#1e293b", "#334155"),
      bio: "AppSec & Rust learner. Auditing auth flows and writing CTF writeups.",
      location: "Toronto, CA",
      github_url: "https://github.com/devonbrooks",
      learning_interests: ["Security", "Rust", "PostgreSQL RLS", "Linux"],
      skills: ["Rust", "Python", "PostgreSQL", "Linux", "OWASP"],
      timezone: "UTC",
      daily_goal_minutes: 30,
      current_streak: 5,
      longest_streak: 12,
      total_xp: 790,
      weekly_xp: 195,
      is_pro: false,
      pro_badge: null,
      streak_freezes_available: 1,
      onboarding_completed: true,
      last_check_in_date: yesterdayUtc,
      referred_by: null,
      created_at: isoHoursAgo(24 * 18),
      updated_at: nowIso,
    },
  ];

  const posts: Post[] = [
    {
      id: "post_1",
      user_id: "user_priya",
      category: "AI/ML",
      minutes_spent: 75,
      description:
        "Implemented LoRA fine-tuning eval harness in PyTorch with cosine warmup. Cut validation perplexity by 11% on our domain benchmark.",
      image_url: null,
      code_snippet: `optimizer = torch.optim.AdamW(lora_params, lr=2e-4, weight_decay=0.01)
scheduler = get_cosine_schedule_with_warmup(optimizer, warmup_steps=120, total_steps=2400)`,
      github_url: "https://github.com/priyanair-ml/lora-eval-kit",
      resource_url: "https://arxiv.org/abs/2106.09685",
      xp_earned: 50,
      is_public: true,
      created_at: isoHoursAgo(2),
      updated_at: isoHoursAgo(2),
      reaction_counts: { fire: 14, clap: 8, boost: 6 },
      user_reactions: ["fire"],
      comments_count: 2,
    },
    {
      id: "post_2",
      user_id: "user_marcus",
      category: "Coding",
      minutes_spent: 65,
      description:
        "Solved two hard segment-tree + lazy propagation problems in C++. Key insight: store lazy tags cleanly before pushing down child bounds.",
      image_url: null,
      code_snippet: `void push(int node, int l, int r) {
  if (!lazy[node]) return;
  tree[node] += (r - l + 1) * lazy[node];
  if (l != r) { lazy[node*2] += lazy[node]; lazy[node*2+1] += lazy[node]; }
  lazy[node] = 0;
}`,
      github_url: "https://github.com/marcuschen-cp/dsa-daily",
      resource_url: null,
      xp_earned: 50,
      is_public: true,
      created_at: isoHoursAgo(5),
      updated_at: isoHoursAgo(5),
      reaction_counts: { fire: 11, clap: 9, boost: 4 },
      user_reactions: [],
      comments_count: 1,
    },
    {
      id: "post_3",
      user_id: "user_sara",
      category: "Project Building",
      minutes_spent: 55,
      description:
        "Built an idempotent Kafka consumer in Spring Boot with dead-letter topic retries and Postgres outbox state tracking.",
      image_url: null,
      code_snippet: null,
      github_url: "https://github.com/sara-codes/outbox-relay",
      resource_url: null,
      xp_earned: 50,
      is_public: true,
      created_at: isoHoursAgo(8),
      updated_at: isoHoursAgo(8),
      reaction_counts: { fire: 7, clap: 5, boost: 5 },
      user_reactions: ["boost"],
      comments_count: 1,
    },
    {
      id: "post_4",
      user_id: "user_alex",
      category: "Project Building",
      minutes_spent: 60,
      description:
        "Shipped timezone-safe streak calculation helpers using pure UTC calendar math and added Vitest edge-case coverage for DST transitions.",
      image_url: null,
      code_snippet: `export function diffCalendarDays(fromKey: string, toKey: string): number {
  const [y1, m1, d1] = fromKey.split("-").map(Number);
  const [y2, m2, d2] = toKey.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}`,
      github_url: "https://github.com/alexrivera-dev/streak-engine",
      resource_url: null,
      xp_earned: 50,
      is_public: true,
      created_at: isoHoursAgo(26),
      updated_at: isoHoursAgo(26),
      reaction_counts: { fire: 9, clap: 6, boost: 3 },
      user_reactions: [],
      comments_count: 1,
    },
    {
      id: "post_5",
      user_id: "user_hana",
      category: "Study",
      minutes_spent: 50,
      description:
        "Studied hybrid vector + BM25 reciprocal rank fusion for production RAG retrieval. Rewrote SQL CTE scoring query to cut p95 latency by 35%.",
      image_url: null,
      code_snippet: null,
      github_url: null,
      resource_url: "https://www.postgresql.org/docs/current/textsearch.html",
      xp_earned: 45,
      is_public: true,
      created_at: isoHoursAgo(11),
      updated_at: isoHoursAgo(11),
      reaction_counts: { fire: 6, clap: 7, boost: 3 },
      user_reactions: [],
      comments_count: 0,
    },
    {
      id: "post_6",
      user_id: "user_liam",
      category: "Reading",
      minutes_spent: 35,
      description:
        "Read chapters 4–5 of Designing Data-Intensive Applications covering Protobuf schema evolution and backward compatibility guarantees.",
      image_url: null,
      code_snippet: null,
      github_url: null,
      resource_url: "https://dataintensive.net",
      xp_earned: 45,
      is_public: true,
      created_at: isoHoursAgo(16),
      updated_at: isoHoursAgo(16),
      reaction_counts: { fire: 4, clap: 8, boost: 2 },
      user_reactions: [],
      comments_count: 0,
    },
    {
      id: "post_7",
      user_id: "user_devon",
      category: "Coding",
      minutes_spent: 45,
      description:
        "Audited Supabase Row Level Security policies to ensure server-derived XP columns cannot be mutated directly from client REST payloads.",
      image_url: null,
      code_snippet: `CREATE POLICY "Users update own non-gamification profile fields"
ON profiles FOR UPDATE USING (auth.uid() = id);`,
      github_url: "https://github.com/devonbrooks/rls-patterns",
      resource_url: null,
      xp_earned: 50,
      is_public: true,
      created_at: isoHoursAgo(30),
      updated_at: isoHoursAgo(30),
      reaction_counts: { fire: 12, clap: 4, boost: 7 },
      user_reactions: ["fire"],
      comments_count: 0,
    },
    {
      id: "post_8",
      user_id: "user_alex",
      category: "AI/ML",
      minutes_spent: 50,
      description:
        "Built a structured Pydantic evaluation pipeline for RAG citations and benchmarked latency across batched embeddings.",
      image_url: null,
      code_snippet: null,
      github_url: "https://github.com/alexrivera-dev/rag-evals",
      resource_url: null,
      xp_earned: 50,
      is_public: true,
      created_at: isoHoursAgo(50),
      updated_at: isoHoursAgo(50),
      reaction_counts: { fire: 5, clap: 4, boost: 2 },
      user_reactions: [],
      comments_count: 0,
    },
  ];

  const comments: Comment[] = [
    {
      id: "cmt_1",
      post_id: "post_1",
      user_id: "user_alex",
      content: "11% perplexity drop with LoRA warmup is huge! Are you using rank 16 or 32?",
      created_at: isoHoursAgo(1.5),
    },
    {
      id: "cmt_2",
      post_id: "post_1",
      user_id: "user_hana",
      content: "Bookmarked the repo for our weekend fine-tuning sprint!",
      created_at: isoHoursAgo(1),
    },
    {
      id: "cmt_3",
      post_id: "post_2",
      user_id: "user_sara",
      content: "Lazy propagation templates saved me so many off-by-one bugs.",
      created_at: isoHoursAgo(4),
    },
    {
      id: "cmt_4",
      post_id: "post_3",
      user_id: "user_alex",
      content: "Outbox pattern + DLQ is super clean. Congrats on Day 14!",
      created_at: isoHoursAgo(6),
    },
    {
      id: "cmt_5",
      post_id: "post_4",
      user_id: "user_priya",
      content: "Pure UTC calendar math avoids so many midnight DST bugs. Almost at 7 days!",
      created_at: isoHoursAgo(22),
    },
  ];

  const reactions: Reaction[] = [
    { id: "rx_1", post_id: "post_1", user_id: "user_alex", type: "fire", created_at: isoHoursAgo(1.6) },
    { id: "rx_2", post_id: "post_3", user_id: "user_alex", type: "boost", created_at: isoHoursAgo(6.2) },
    { id: "rx_3", post_id: "post_7", user_id: "user_alex", type: "fire", created_at: isoHoursAgo(25) },
  ];

  const follows: Follow[] = [
    { id: "fol_1", follower_id: "user_alex", following_id: "user_priya", created_at: isoHoursAgo(200) },
    { id: "fol_2", follower_id: "user_alex", following_id: "user_marcus", created_at: isoHoursAgo(180) },
    { id: "fol_3", follower_id: "user_alex", following_id: "user_sara", created_at: isoHoursAgo(150) },
    { id: "fol_4", follower_id: "user_priya", following_id: "user_alex", created_at: isoHoursAgo(160) },
    { id: "fol_5", follower_id: "user_sara", following_id: "user_alex", created_at: isoHoursAgo(140) },
    { id: "fol_6", follower_id: "user_hana", following_id: "user_alex", created_at: isoHoursAgo(90) },
    { id: "fol_7", follower_id: "user_marcus", following_id: "user_priya", created_at: isoHoursAgo(120) },
    { id: "fol_8", follower_id: "user_liam", following_id: "user_priya", created_at: isoHoursAgo(100) },
  ];

  // Build rich 30-day activity history for user_alex (active on 19 of last 29 days, including last 6 consecutive days up to yesterday!)
  const dailyActivities: DailyActivity[] = [];
  const alexPattern = [
    { offset: -29, mins: 45, cats: ["Coding"] as const },
    { offset: -28, mins: 55, cats: ["Project Building"] as const },
    { offset: -27, mins: 30, cats: ["Reading"] as const },
    { offset: -25, mins: 60, cats: ["AI/ML"] as const },
    { offset: -24, mins: 40, cats: ["Coding"] as const },
    { offset: -23, mins: 50, cats: ["Study"] as const },
    { offset: -21, mins: 70, cats: ["Project Building"] as const },
    { offset: -20, mins: 35, cats: ["Coding"] as const },
    { offset: -18, mins: 90, cats: ["AI/ML", "Coding"] as const },
    { offset: -17, mins: 45, cats: ["Study"] as const },
    { offset: -15, mins: 65, cats: ["Project Building"] as const },
    { offset: -13, mins: 50, cats: ["Coding"] as const },
    { offset: -11, mins: 30, cats: ["Reading"] as const },
    // 6-day current streak ending yesterday (-6 through -1)
    { offset: -6, mins: 45, cats: ["Coding"] as const },
    { offset: -5, mins: 60, cats: ["Study"] as const },
    { offset: -4, mins: 55, cats: ["Project Building"] as const },
    { offset: -3, mins: 75, cats: ["AI/ML"] as const },
    { offset: -2, mins: 50, cats: ["AI/ML"] as const },
    { offset: -1, mins: 60, cats: ["Project Building"] as const },
  ];

  for (const item of alexPattern) {
    const dateKey = addCalendarDays(todayUtc, item.offset);
    dailyActivities.push({
      id: `act_alex_${dateKey}`,
      user_id: "user_alex",
      activity_date: dateKey,
      minutes_spent: item.mins,
      check_ins_count: 1,
      xp_earned: 50,
      categories: [...item.cats],
      freeze_used: false,
      created_at: `${dateKey}T15:00:00.000Z`,
      updated_at: `${dateKey}T15:00:00.000Z`,
    });
  }

  // Also seed recent 7-day activities for leaderboard peers so weekly analytics look realistic
  const peerUsers = [
    { id: "user_priya", mins: 70, xp: 65 },
    { id: "user_marcus", mins: 65, xp: 60 },
    { id: "user_sara", mins: 55, xp: 55 },
    { id: "user_hana", mins: 50, xp: 50 },
    { id: "user_liam", mins: 35, xp: 40 },
  ];
  for (const peer of peerUsers) {
    for (let offset = -6; offset <= 0; offset++) {
      const dateKey = addCalendarDays(todayUtc, offset);
      dailyActivities.push({
        id: `act_${peer.id}_${dateKey}`,
        user_id: peer.id,
        activity_date: dateKey,
        minutes_spent: peer.mins,
        check_ins_count: 1,
        xp_earned: peer.xp,
        categories: ["Coding"],
        freeze_used: false,
        created_at: `${dateKey}T14:00:00.000Z`,
        updated_at: `${dateKey}T14:00:00.000Z`,
      });
    }
  }

  const xpTransactions: XpTransaction[] = alexPattern.slice(-6).map((item) => {
    const dateKey = addCalendarDays(todayUtc, item.offset);
    return {
      id: `xp_alex_${dateKey}`,
      user_id: "user_alex",
      amount: 50,
      reason: `Daily Check-In + ${item.cats[0]} Bonus`,
      idempotency_key: `seed_checkin:user_alex:${dateKey}`,
      metadata: { category: item.cats[0] },
      created_at: `${dateKey}T15:00:00.000Z`,
    };
  });

  const userAchievements: UserAchievement[] = [
    {
      id: "ua_1",
      user_id: "user_alex",
      achievement_id: ACHIEVEMENTS_CATALOG[0].id, // First Check-In
      unlocked_at: isoHoursAgo(24 * 29),
    },
    {
      id: "ua_2",
      user_id: "user_alex",
      achievement_id: ACHIEVEMENTS_CATALOG[1].id, // 3-Day Streak
      unlocked_at: isoHoursAgo(24 * 4),
    },
    {
      id: "ua_3",
      user_id: "user_alex",
      achievement_id: ACHIEVEMENTS_CATALOG[7].id, // Consistency Champion (14+ active days)
      unlocked_at: isoHoursAgo(24 * 2),
    },
  ];

  const notifications: Notification[] = [
    {
      id: "notif_1",
      user_id: "user_alex",
      actor_id: "user_priya",
      type: "comment",
      title: "Priya Nair commented on your check-in",
      body: "\"Pure UTC calendar math avoids so many midnight DST bugs. Almost at 7 days!\"",
      link_url: "/feed",
      is_read: false,
      created_at: isoHoursAgo(22),
    },
    {
      id: "notif_2",
      user_id: "user_alex",
      actor_id: "user_hana",
      type: "follow",
      title: "Hana Takahashi started following you",
      body: "Follow back to compare weekly consistency on the Friends Leaderboard.",
      link_url: "/profile/hana_data",
      is_read: false,
      created_at: isoHoursAgo(24),
    },
    {
      id: "notif_3",
      user_id: "user_alex",
      actor_id: "user_sara",
      type: "reaction",
      title: "Sara Al-Mansoor fired up your post",
      body: "Reacted 🔥 to your Project Building streak update.",
      link_url: "/feed",
      is_read: true,
      created_at: isoHoursAgo(25),
    },
    {
      id: "notif_4",
      user_id: "user_alex",
      actor_id: null,
      type: "leaderboard",
      title: "You are #5 on this week's Global Leaderboard",
      body: "Log a check-in today to reach a 7-Day Streak (+100 XP bonus) and climb to Top 4!",
      link_url: "/leaderboard",
      is_read: false,
      created_at: isoHoursAgo(3),
    },
  ];

  const referrals: Referral[] = [
    {
      id: "ref_1",
      referrer_id: "user_alex",
      referred_id: "user_sara",
      status: "qualified",
      xp_awarded: 100,
      created_at: isoHoursAgo(24 * 35),
      qualified_at: isoHoursAgo(24 * 34),
    },
  ];

  const subscriptions: Subscription[] = [
    {
      id: "sub_alex",
      user_id: "user_alex",
      plan: "free",
      status: "active",
      provider: "demo",
      provider_customer_id: null,
      provider_subscription_id: null,
      current_period_end: null,
      created_at: isoHoursAgo(24 * 45),
      updated_at: nowIso,
    },
  ];

  const streakFreezes: StreakFreeze[] = [
    {
      id: "frz_alex_1",
      user_id: "user_alex",
      used_for_date: null,
      source: "starter",
      created_at: isoHoursAgo(24 * 45),
      used_at: null,
    },
  ];

  return {
    version: 1,
    currentUserId: "user_alex",
    profiles,
    posts,
    reactions,
    comments,
    follows,
    dailyActivities,
    xpTransactions,
    userAchievements,
    notifications,
    referrals,
    subscriptions,
    streakFreezes,
    reports: [],
  };
}
