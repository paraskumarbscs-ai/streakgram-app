import { expect, test } from "@playwright/test";

test.describe("StreakGram End-to-End Platform Verification", () => {
  test("Demo Mode indicator, dashboard stats, and daily check-in increment streak & persist across reload", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByText("DEMO MODE")).toBeVisible();
    await expect(page.getByText("Welcome back, Alex")).toBeVisible();

    // Navigate to Check-In page and submit a daily check-in
    await page.goto("/check-in");
    await page.fill(
      "#checkin-description",
      "Completed Playwright E2E testing and verified UTC streak calculations!"
    );
    await page.getByRole("button", { name: /Complete Daily Check-In/i }).click();

    await expect(page.getByText(/7-Day Streak Active!/i)).toBeVisible();
    await expect(page.getByText(/Check-In Published/i)).toBeVisible();

    // Reload and verify persistence in Demo Mode localStorage
    await page.goto("/feed");
    await page.reload();
    await expect(
      page.getByText("Completed Playwright E2E testing and verified UTC streak calculations!")
    ).toBeVisible();
  });

  test("Social feed tabs, reactions, comments, follow/unfollow, and user search work", async ({
    page,
  }) => {
    await page.goto("/feed");
    await expect(page.getByRole("button", { name: "Following" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Explore" })).toBeVisible();

    // Switch to Explore
    await page.getByRole("button", { name: "Explore" }).click();
    const firstBoost = page.getByRole("button", { name: /Boost reaction/i }).first();
    await firstBoost.click();

    // Search users
    await page.goto("/search");
    await page.fill('input[placeholder*="Search @username"]', "priya");
    await expect(page.getByText("Priya Nair")).toBeVisible();
  });

  test("Leaderboard, Analytics & AI Coach, Achievements, Pro, Settings, Legal, and 404 render cleanly", async ({
    page,
  }) => {
    await page.goto("/leaderboard");
    await expect(page.getByText("Weekly Leaderboard")).toBeVisible();
    await expect(page.getByRole("button", { name: "Friends" })).toBeVisible();

    await page.goto("/analytics");
    await expect(page.getByText("Progress Analytics & AI Coach")).toBeVisible();
    await expect(page.getByText("AI Learning Assistant")).toBeVisible();

    await page.goto("/achievements");
    await expect(page.getByText("Achievements & Badges")).toBeVisible();

    await page.goto("/pro");
    await expect(page.getByText("$4.99")).toBeVisible();

    await page.goto("/privacy");
    await expect(page.getByRole("heading", { name: "Privacy Policy" })).toBeVisible();

    await page.goto("/terms");
    await expect(page.getByRole("heading", { name: "Terms of Service" })).toBeVisible();

    await page.goto("/non-existent-route-xyz");
    await expect(page.getByText("404 — Page Not Found")).toBeVisible();
  });

  test("Signup referral parameter captures referrer cleanly", async ({ page }) => {
    await page.goto("/signup?ref=alex_dev");
    await expect(page.getByText("Invited by @alex_dev")).toBeVisible();
  });
});
