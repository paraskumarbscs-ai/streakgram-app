import { beforeEach, describe, expect, it } from "vitest";
import { useDemoStore } from "@/lib/data/demo-store";

describe("Demo Store Integration Flow", () => {
  beforeEach(() => {
    useDemoStore.getState().resetDemo();
  });

  it("supports signup with referral, onboarding qualification (+100 XP), check-in, reactions, comments, and Pro demo", () => {
    const store = useDemoStore.getState();

    const initialAlex = store.db.profiles.find((p) => p.id === "user_alex")!;
    const alexXpBefore = initialAlex.total_xp;

    // 1. Register new user referred by alex_dev
    const signUpRes = useDemoStore.getState().signUpDemo({
      full_name: "Jordan Kim",
      username: "jordan_ml",
      email: "jordan@example.com",
      referral_code: "alex_dev",
    });
    expect(signUpRes.ok).toBe(true);

    // 2. Complete onboarding -> should qualify alex_dev referral (+100 XP)
    const onboardRes = useDemoStore.getState().completeOnboardingDemo({
      bio: "Learning PyTorch and TypeScript daily",
      daily_goal_minutes: 30,
      timezone: "UTC",
    });
    expect(onboardRes.ok).toBe(true);

    const updatedAlex = useDemoStore
      .getState()
      .db.profiles.find((p) => p.id === "user_alex")!;
    expect(updatedAlex.total_xp).toBe(alexXpBefore + 100);

    // 3. Submit daily check-in as new user
    const checkInRes = useDemoStore.getState().submitCheckInDemo({
      category: "AI/ML",
      minutes_spent: 45,
      description: "Built first vector index benchmark in Python.",
    });
    expect(checkInRes.ok).toBe(true);
    expect(checkInRes.result?.newStreak).toBe(1);
    expect(checkInRes.result?.xpEarned).toBeGreaterThanOrEqual(50);

    const createdPostId = checkInRes.result!.post.id;

    // 4. React (toggle on and off prevents duplicates)
    useDemoStore.getState().toggleReactionDemo(createdPostId, "fire");
    expect(
      useDemoStore
        .getState()
        .db.posts.find((p) => p.id === createdPostId)!.reaction_counts.fire
    ).toBe(1);

    useDemoStore.getState().toggleReactionDemo(createdPostId, "fire");
    expect(
      useDemoStore
        .getState()
        .db.posts.find((p) => p.id === createdPostId)!.reaction_counts.fire
    ).toBe(0);

    // 5. Add comment
    const cmtRes = useDemoStore
      .getState()
      .addCommentDemo(createdPostId, "Excited for Day 2!");
    expect(cmtRes.ok).toBe(true);

    // 6. Activate Demo Pro
    useDemoStore.getState().activateProDemo();
    const jordan = useDemoStore
      .getState()
      .db.profiles.find((p) => p.username === "jordan_ml")!;
    expect(jordan.is_pro).toBe(true);
    expect(jordan.streak_freezes_available).toBe(3); // 1 starter + 2 Pro monthly
  });
});
