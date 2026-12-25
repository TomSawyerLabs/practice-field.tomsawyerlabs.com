import { test, expect } from "@playwright/test";

const url = "https://practice-field.tomsawyerlabs.com";

test.describe("Home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("has its title, canonical link, and social cards", async ({ page }) => {
    const title = "Practice Field at Tom Sawyer Labs";
    await expect(page).toHaveTitle(title);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `${url}/`,
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      title,
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      `${url}/og.png`,
    );
  });

  test("links to every section from the contents", async ({ page }) => {
    const links = page.getByRole("navigation").getByRole("link");
    await expect(links).toHaveCount(7);
    for (const link of await links.all()) {
      const name = (await link.textContent())!;
      const id = (await link.getAttribute("href"))!.slice(1);
      await expect(
        page.locator(`section[id="${id}"]`).getByRole("heading", { level: 2 }),
      ).toHaveText(name);
    }
  });

  test("links to the scheduler", async ({ page }) => {
    await expect(
      page.getByRole("link", { name: "Reserve field time" }),
    ).toHaveAttribute(
      "href",
      "https://practice-field-scheduler.tomsawyerlabs.com",
    );
  });

  test("fits a small phone without scrolling sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
  });

  test("prints the rules without the site's controls", async ({ page }) => {
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".contents")).toBeHidden();
    await expect(page.locator(".button")).toBeHidden();
    await expect(page.getByText("Closed-toe shoes only")).toBeVisible();
    await expect(
      page.getByText("practice-field-scheduler.tomsawyerlabs.com"),
    ).toBeVisible();
  });

  test("prints in color on white, even from dark mode", async ({ page }) => {
    await page.emulateMedia({ media: "print", colorScheme: "dark" });
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(255, 255, 255)",
    );
    await expect(page.locator(".placard-head")).toHaveCSS(
      "background-color",
      "rgb(245, 183, 0)",
    );
    await expect(page.locator(".site-map .lab .roof").first()).toHaveCSS(
      "fill",
      "rgb(143, 217, 204)",
    );
  });

  test("prints on two pages", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium can print to PDF");
    await page.evaluate(() => document.fonts.ready);
    const pdf = await page.pdf({ preferCSSPageSize: true });
    expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  });

  test("serves its icons and social card", async ({ page, request }) => {
    const hrefs = await page
      .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
      .evaluateAll((links) => links.map((l) => l.getAttribute("href")!));
    expect(hrefs).toHaveLength(3);
    // og:image is absolute (production URL), so check its path here.
    for (const href of [...hrefs, "/og.png"]) {
      const response = await request.get(href);
      expect(response.status(), href).toBe(200);
      expect(response.headers()["content-type"], href).toMatch(/^image\//);
    }
  });
});

test("the not-found page links home", async ({ page }) => {
  await page.goto("/nonexistent-page");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("404");
  await expect(
    page.getByRole("link", { name: "Go to the practice field rules" }),
  ).toHaveAttribute("href", "/");
});
