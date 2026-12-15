import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/public/**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [] }) }),
  );
  await page.route("**/api/public/theme", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: {} }) }),
  );
  await page.route("**/api/public/pages/**", (route) =>
    route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ error: "Not found" }) }),
  );
  await page.route("**/api/public/projects/*", (route) =>
    route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ error: "Not found" }) }),
  );
  await page.route(/^https:\/\/(titipin\.me|oktaavsm\.bccdev\.id)/, (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><html><body>mock</body></html>" }),
  );
  await page.addInitScript(() => {
    try {
      window.sessionStorage?.setItem("xp:booted", "1");
    } catch {
      // Ignore restricted origins (e.g. embedded frames)
    }
  });
});

test("lead-self ?experience=1 renders chapters and walks End/Home without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/lead-self?experience=1");
  await expect(page.locator("html.xp")).toHaveCount(1, { timeout: 10000 });
  await expect(page.locator("[data-chapter='journey']")).toBeVisible();

  await page.keyboard.press("End");
  await expect(page.locator("[data-chapter='being-built']")).toBeVisible();

  await page.keyboard.press("Home");
  await expect(page.locator("[data-chapter='journey']")).toBeVisible();
  expect(errors).toEqual([]);
});

test("all secondary public pages render cleanly under ?experience=1", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  // Projects + category filter + detail
  await page.goto("/projects?experience=1");
  await expect(page.locator("html.xp")).toHaveCount(1, { timeout: 10000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("section").first()).toHaveCSS("opacity", "1");

  await page.goto("/projects/titipin-web?experience=1");
  await expect(page.getByRole("heading", { level: 1, name: /Titipin Web/i })).toBeVisible();

  // Experiences
  await page.goto("/experiences?experience=1");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // Articles
  await page.goto("/articles?experience=1");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // Resume
  await page.goto("/resume?experience=1");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // Systems
  await page.goto("/systems?experience=1");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // Contact
  await page.goto("/contact?experience=1");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  expect(errors).toEqual([]);
});

test("/admin remains isolated from html.xp styling", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/admin?experience=1");
  await expect(page.locator("html.xp")).toHaveCount(0);
  await expect(page.locator("body")).toBeVisible();
  expect(errors).toEqual([]);
});
