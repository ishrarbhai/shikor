import { test, expect } from "@playwright/test";

// These tests require a running Supabase + a real OAuth flow.
// They are skipped by default; enable locally by removing the conditional skip.
test.describe("guest booking", () => {
  test.skip(!process.env.E2E_BOOKING, "Set E2E_BOOKING=1 to run");
  test("books and reveals address", async ({ page }) => {
    await page.goto("/discover");
    await page.getByRole("link").first().click();
    await page.getByRole("link", { name: /sign in to book/i }).click();
    // OAuth flow is stubbed in E2E env.
    await page.getByRole("button", { name: /continue with google/i }).click();
    await page.getByRole("link", { name: /book/i }).click();
    await page.getByRole("button", { name: /pay & confirm booking/i }).click();
    await expect(page.getByText(/booking confirmed/i)).toBeVisible();
    await expect(page.getByText(/full address \(unlocked\)/i)).toBeVisible();
  });
});
