import { describe, expect, it } from "vitest";
import { checkInSchema, profileEditSchema } from "@/lib/validation/schemas";
import { generateDeterministicAiInsights } from "@/lib/ai/insights-engine";
import { createInitialDemoState } from "@/lib/data/demo-seed";

describe("Validation Schemas & AI Insights Fallback", () => {
  it("enforces 280-char progress limit and valid URLs in check-in schema", () => {
    const tooLong = "a".repeat(281);
    const badResult = checkInSchema.safeParse({
      category: "Coding",
      minutes_spent: 30,
      description: tooLong,
    });
    expect(badResult.success).toBe(false);

    const goodResult = checkInSchema.safeParse({
      category: "AI/ML",
      minutes_spent: 45,
      description: "Built evaluation suite for RAG citation precision.",
      github_url: "https://github.com/example/repo",
      resource_url: "",
    });
    expect(goodResult.success).toBe(true);
    if (goodResult.success) {
      expect(goodResult.data.resource_url).toBeNull();
    }
  });

  it("validates unique username format in profile edit schema", () => {
    const invalid = profileEditSchema.safeParse({
      username: "Bad Handle!",
      full_name: "Alex Rivera",
      bio: "Learning daily",
      timezone: "UTC",
      daily_goal_minutes: 30,
      learning_interests: ["Coding"],
      skills: ["TypeScript"],
    });
    expect(invalid.success).toBe(false);
  });

  it("produces rich deterministic AI insights when no API key is configured", () => {
    const seed = createInitialDemoState();
    const alex = seed.profiles.find((p) => p.id === "user_alex")!;
    const report = generateDeterministicAiInsights({
      profile: alex,
      activities: seed.dailyActivities.filter((a) => a.user_id === "user_alex"),
      posts: seed.posts.filter((p) => p.user_id === "user_alex"),
    });

    expect(report.provider).toBe("deterministic");
    expect(report.consistencyScore).toBeGreaterThan(0);
    expect(report.habitRecommendations.length).toBeGreaterThanOrEqual(3);
    expect(report.improvementSuggestions.length).toBeGreaterThanOrEqual(3);
  });
});
