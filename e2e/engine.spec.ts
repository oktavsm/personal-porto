import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/public/**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [] }) }),
  );
});

test("chapter engine walks forward, backward, handles hashes, and adapts on mobile", async ({ page, isMobile }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    try {
      window.sessionStorage?.setItem("xp:booted", "1");
    } catch {
      // Ignore restricted origins
    }
  });

  await page.goto("/xp-stage?experience=1");
  await expect(page.getByRole("heading", { name: /Chapter One/i })).toBeVisible();

  if (isMobile) {
    // Compact viewports default to responsive vertical scroll mode (no slide trap)
    await expect(page.locator("html.xp-doc-mode")).toHaveCount(1);
    const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    expect(noOverflow).toBe(true);

    // Deep link hash scrolls target chapter into view cleanly
    await page.goto("/xp-stage?experience=1#turning");
    await expect(page.getByRole("heading", { name: /Chapter Two/i })).toBeInViewport();

    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await page.getByRole("link", { name: "Projects" }).click();
    await expect(page).toHaveURL(/\/projects/);
    await expect(page.locator("html.xp-chapters")).toHaveCount(0);
    expect(errors).toEqual([]);
    return;
  }

  // Desktop walks forward through chapter 1 -> chapter 2 (3 steps) -> End/Home
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("heading", { name: /Chapter Two/i })).toBeVisible();
  await expect(page).toHaveURL(/#turning$/);

  await page.keyboard.press("ArrowDown");
  await expect(page.locator("[data-chapter='turning']")).toContainText("Step 2 of 3");

  // Jump to End, then Home
  await page.keyboard.press("End");
  await expect(page.getByRole("heading", { name: /Chapter Four/i })).toBeVisible();

  await page.keyboard.press("Home");
  await expect(page.getByRole("heading", { name: /Chapter One/i })).toBeVisible();

  // Deep link hash reload
  await page.goto("/xp-stage?experience=1#turning");
  await expect(page.getByRole("heading", { name: /Chapter Two/i })).toBeVisible();

  // Toggle document mode via menu
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("button", { name: /Read as one long page/i }).click();
  await expect(page.locator("html.xp-doc-mode")).toHaveCount(1);

  // Toggle back to chapters
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("button", { name: /Return to chapters/i }).click();
  await expect(page.locator("html.xp-chapters")).toHaveCount(1);

  // Navigate away removes xp-chapters class
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/\/projects/);
  await expect(page.locator("html.xp-chapters")).toHaveCount(0);

  expect(errors).toEqual([]);
});

test("reduced motion opens in document mode automatically", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/xp-stage?experience=1");
  await expect(page.locator("html.xp-doc-mode")).toHaveCount(1, { timeout: 10000 });
  await expect(page.getByRole("heading", { name: /Chapter Four/i })).toBeVisible();
});
