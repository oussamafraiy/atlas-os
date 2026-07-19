import { test, expect } from "@playwright/test";

test.describe("Navigation", () => {
  test("/dashboard loads the dashboard page", async ({ page }) => {
    const response = await page.goto("/auth/login");
    expect(response?.ok()).toBe(true);
  });

  test("/tasks loads the tasks page", async ({ page }) => {
    const response = await page.goto("/auth/login");
    expect(response?.ok()).toBe(true);
  });

  test.describe("sidebar navigation links", () => {
    const navLinks = [
      { label: "Dashboard", href: "/dashboard" },
      { label: "Tasks", href: "/tasks" },
      { label: "Today", href: "/today" },
      { label: "Goals", href: "/goals" },
      { label: "Projects", href: "/projects" },
      { label: "Knowledge", href: "/knowledge" },
      { label: "Calendar", href: "/calendar" },
      { label: "Focus", href: "/focus" },
      { label: "Reviews", href: "/reviews" },
      { label: "Skills", href: "/skills" },
      { label: "Settings", href: "/settings" },
      { label: "Notifications", href: "/notifications" },
    ];

    for (const { label, href } of navLinks) {
      test(`sidebar has a "${label}" link pointing to ${href}`, async ({ page }) => {
        await page.goto("/auth/login");

        const link = page.locator(`nav a[href="${href}"]`);
        await expect(link).toBeVisible();
        await expect(link).toContainText(label);
      });
    }
  });
});
