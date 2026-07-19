import { test, expect } from "@playwright/test";

test.describe("Authentication", () => {
  test("login page renders the login form with required inputs", async ({ page }) => {
    const response = await page.goto("/auth/login");
    expect(response?.ok()).toBe(true);

    await expect(page.locator("h1")).toContainText("Welcome back");

    const emailInput = page.locator('input[name="email"]');
    await expect(emailInput).toBeVisible();
    await expect(emailInput).toHaveAttribute("type", "email");

    const passwordInput = page.locator('input[name="password"]');
    await expect(passwordInput).toBeVisible();
    await expect(passwordInput).toHaveAttribute("type", "password");

    const submitButton = page.locator('button[type="submit"]');
    await expect(submitButton).toBeVisible();
    await expect(submitButton).toContainText("Sign in");
  });

  test("signup page renders the signup form", async ({ page }) => {
    const response = await page.goto("/auth/signup");
    expect(response?.ok()).toBe(true);

    await expect(page.locator("h1")).toContainText("Create your account");

    await expect(page.locator('input[name="display_name"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('input[name="confirm_password"]')).toBeVisible();

    const submitButton = page.locator('button[type="submit"]');
    await expect(submitButton).toBeVisible();
    await expect(submitButton).toContainText("Create account");
  });

  test("login form can be filled and submitted", async ({ page }) => {
    await page.goto("/auth/login");

    await page.locator('input[name="email"]').fill("test@example.com");
    await page.locator('input[name="password"]').fill("password123");

    await expect(page.locator('input[name="email"]')).toHaveValue("test@example.com");
    await expect(page.locator('input[name="password"]')).toHaveValue("password123");

    await page.locator('button[type="submit"]').click();
  });

  test("reset password page renders the reset form", async ({ page }) => {
    const response = await page.goto("/auth/reset-password");
    expect(response?.ok()).toBe(true);

    await expect(page.locator("h1")).toContainText("Reset your password");

    await expect(page.locator('input[name="email"]')).toBeVisible();

    const submitButton = page.locator('button[type="submit"]');
    await expect(submitButton).toBeVisible();
    await expect(submitButton).toContainText("Send reset link");
  });

  test("unauthenticated access to /dashboard redirects to /auth/login", async ({ page }) => {
    await page.goto("/dashboard");
    await page.waitForURL("**/auth/login**");
    expect(page.url()).toContain("/auth/login");
    expect(page.url()).toContain("redirect_to=%2Fdashboard");
  });
});
