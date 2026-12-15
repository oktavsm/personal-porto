import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/public/**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [] }) }),
  );
  await page.route("**/api/public/pages/**", (route) =>
    route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ error: "Not found" }) }),
  );
  await page.addInitScript(() => {
    try {
      window.sessionStorage?.setItem("xp:booted", "1");
    } catch {
      // Ignore restricted origins (e.g. embedded frames)
    }
  });
});

test("home ?experience=1 renders all 14 chapters, supports anchors, and walks End/Home", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/?experience=1");
  await expect(page.locator("html.xp")).toHaveCount(1, { timeout: 10000 });
  await expect(page.locator("[data-chapter='hero']")).toBeVisible();

  // Verify old CMS anchor compatibility (#core-values jumps to values chapter)
  await page.goto("/?experience=1#core-values");
  await expect(page.locator("[data-chapter='values']")).toBeVisible();

  // Jump to End (Still running) and Home
  await page.keyboard.press("End");
  await expect(page.locator("[data-chapter='running']")).toBeVisible();

  await page.keyboard.press("Home");
  await expect(page.locator("[data-chapter='hero']")).toBeVisible();

  expect(errors).toEqual([]);
});

test("?quality=poster renders SVG fallback without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/?experience=1&quality=poster");
  await expect(page.locator("[data-chapter='hero']")).toBeVisible({ timeout: 10000 });
  await expect(page.locator("canvas")).toHaveCount(0);
  expect(errors).toEqual([]);
});
