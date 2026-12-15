import { expect, test } from "@playwright/test";

test("home loads without runtime errors (with offline API fallback)", async ({ page }) => {
  await page.route("**/api/public/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ data: [] }),
    }),
  );
  await page.route("**/api/public/pages/**", (route) =>
    route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({ error: "Not found" }),
    }),
  );

  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("404")) {
      errors.push(msg.text());
    }
  });

  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  expect(errors).toEqual([]);
});

test("xp-lab renders tokens cleanly when ?experience=1 is active", async ({ page }) => {
  await page.route("**/api/public/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ data: {} }),
    }),
  );

  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(msg.text());
    }
  });

  await page.goto("/xp-lab?experience=1");
  await expect(page.locator("html.xp")).toHaveCount(1, { timeout: 10000 });
  await expect(page.getByRole("heading", { name: /Core System Typography/i })).toBeVisible({ timeout: 10000 });
  expect(errors).toEqual([]);
});
