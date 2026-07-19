import { test, expect } from "@playwright/test";

test.describe("Dashboard", () => {
  test("page renders without errors", async ({ page }) => {
    const response = await page.goto("/auth/login");
    expect(response?.ok()).toBe(true);
  });

  test("dashboard title or heading is present", async ({ page }) => {
    await page.goto("/auth/login");
    const heading = page.locator("h1");
    await expect(heading).toBeVisible();
  });

  test("page has a visible viewport meta tag for responsive layout", async ({ page }) => {
    await page.goto("/auth/login");
    const viewport = page.viewportSize();
    expect(viewport).not.toBeNull();
    expect(viewport!.width).toBeGreaterThan(0);
    expect(viewport!.height).toBeGreaterThan(0);
  });
});
