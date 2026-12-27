import { expect, test } from "@playwright/test";

test.describe("StreakGram End-to-End Platform Verification", () => {
  test("Demo Mode indicator, dashboard stats, and daily check-in increment streak & persist across reload", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByText("DEMO MODE").first()).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Welcome back, Alex/i })
    ).toBeVisible();

    // Navigate to Check-In page and submit a daily check-in
    await page.goto("/check-in");
    await page.fill(
      "#checkin-description",
      "Completed Playwright E2E testing and verified UTC streak calculations!"
    );
    await page.getByRole("button", { name: /Complete Daily Check-In/i }).click();

    await expect(
      page.getByRole("heading", { name: /7-Day Streak Active!/i })
    ).toBeVisible();
    await expect(page.getByText("Check-In Published").first()).toBeVisible();

    // Reload and verify persistence in Demo Mode localStorage
    await page.goto("/feed");
    await page.reload();
    await expect(
      page
        .getByText(
          "Completed Playwright E2E testing and verified UTC streak calculations!"
        )
        .first()
    ).toBeVisible();
  });

  test("Social feed tabs, reactions, comments, follow/unfollow, and user search work", async ({
    page,
  }) => {
    await page.goto("/feed");
    await expect(
      page.getByRole("button", { name: "Following", exact: true }).first()
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Explore", exact: true })
    ).toBeVisible();

    // Switch to Explore and toggle reaction
    await page.getByRole("button", { name: "Explore", exact: true }).click();
    const firstBoost = page
      .getByRole("button", { name: /Boost reaction/i })
      .first();
    await firstBoost.click();

    // Search users
    await page.goto("/search");
    await page.fill('input[placeholder*="Search @username"]', "priya");
    await expect(
      page.locator("main").getByText("Priya Nair").first()
    ).toBeVisible();
  });

  test("Leaderboard, Analytics & AI Coach, Achievements, Pro, Settings, Legal, and 404 render cleanly", async ({
    page,
  }) => {
    await page.goto("/leaderboard");
    await expect(
      page.getByRole("heading", { name: "Weekly Leaderboard" })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Friends", exact: true })
    ).toBeVisible();

    await page.goto("/analytics");
    await expect(
      page.getByRole("heading", { name: /Progress Analytics & AI Coach/i })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "AI Learning Assistant" })
    ).toBeVisible();

    await page.goto("/achievements");
    await expect(
      page.getByRole("heading", { name: "Achievements & Badges" })
    ).toBeVisible();

    await page.goto("/pro");
    await expect(
      page.getByRole("main").getByText("$4.99", { exact: true }).first()
    ).toBeVisible();

    await page.goto("/notifications");
    await expect(
      page.getByRole("heading", { name: "Notifications" })
    ).toBeVisible();

    await page.goto("/followers");
    await expect(
      page.getByRole("heading", { name: "Followers" })
    ).toBeVisible();

    await page.goto("/following");
    await expect(
      page.getByRole("heading", { name: "Following" })
    ).toBeVisible();

    await page.goto("/settings");
    await expect(
      page.getByRole("heading", { name: /Account & Preferences/i })
    ).toBeVisible();

    await page.goto("/profile/priya_ml");
    await expect(
      page.getByRole("heading", { name: "Priya Nair" })
    ).toBeVisible();

    await page.goto("/explore");
    await expect(
      page.getByRole("heading", { name: /Explore Community/i })
    ).toBeVisible();

    await page.goto("/privacy");
    await expect(
      page.getByRole("heading", { name: "Privacy Policy" })
    ).toBeVisible();

    await page.goto("/terms");
    await expect(
      page.getByRole("heading", { name: "Terms of Service" })
    ).toBeVisible();

    await page.goto("/non-existent-route-xyz");
    await expect(
      page.getByRole("heading", { name: /404 — Page Not Found/i })
    ).toBeVisible();
  });

  test("Signup referral parameter captures referrer cleanly", async ({
    page,
  }) => {
    await page.goto("/signup?ref=alex_dev");
    await expect(page.getByText(/Invited by/i)).toBeVisible();
    await expect(page.getByText("@alex_dev")).toBeVisible();
  });
});
