import { test, expect } from "@playwright/test";

test("discover page renders seed events", async ({ page }) => {
  await page.goto("/discover");
  await expect(page.getByRole("heading", { name: "Discover experiences" })).toBeVisible();
  // At least one of the seeded titles should be visible.
  await expect(page.getByText(/Tangail|Gazipur|Old Dhaka|Sylhet|Bandarban|Khulna/i).first()).toBeVisible();
});

test("event detail page hides full address pre-booking", async ({ page }) => {
  await page.goto("/discover");
  await page.getByRole("link").first().click();
  await expect(page.getByText(/full address revealed after booking/i)).toBeVisible();
  // The seed address contains "Village:" — must not appear in DOM.
  await expect(page.getByText(/Village:\s*Kamalbari|Village:\s*Tearpur/i)).toHaveCount(0);
});

test("login page offers Google sign-in", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("button", { name: /continue with google/i })).toBeVisible();
});
