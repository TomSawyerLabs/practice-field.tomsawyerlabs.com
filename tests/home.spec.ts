import { test, expect } from "@playwright/test";

test.describe("Home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("has its title and canonical link", async ({ page }) => {
    await expect(page).toHaveTitle("Practice Field at Tom Sawyer Labs");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://practice-field.tomsawyerlabs.com/",
    );
  });

  test("links to the scheduler", async ({ page }) => {
    await expect(
      page.getByRole("link", { name: "Reserve field time" }),
    ).toHaveAttribute(
      "href",
      "https://practice-field-scheduler.tomsawyerlabs.com",
    );
  });

  test("links to the pFMS software", async ({ page }) => {
    await expect(page.getByRole("link", { name: "pFMS" })).toHaveAttribute(
      "href",
      "https://github.com/TomSawyerLabs/practice-field-management-system",
    );
  });

  test("shows the field photos and a clip", async ({ page }) => {
    for (const name of [/practice field from one corner/, /Yellow balls/]) {
      const photo = page.getByRole("img", { name });
      await photo.scrollIntoViewIfNeeded();
      await expect(photo).toHaveJSProperty("complete", true);
      expect(
        await photo.evaluate((img: HTMLImageElement) => img.naturalWidth),
      ).toBeGreaterThan(0);
    }
    const clip = page.getByLabel(/Two robots practicing/);
    for (const name of ["src", "poster"]) {
      const url = await clip.getAttribute(name);
      expect((await page.request.get(url!)).ok()).toBe(true);
    }
  });

  test("goes to the rules and back", async ({ page }) => {
    const heading = page.getByRole("heading", { level: 1 });
    await page.getByRole("link", { name: "Rules" }).click();
    await expect(heading).toHaveText("Practice Field Rules");
    await page.getByRole("link", { name: "FRC PRACTICE FIELD" }).click();
    await expect(heading).toHaveText("Practice Field");
  });

  test("goes straight to the map from Getting here", async ({ page }) => {
    await page.getByRole("link", { name: "Getting here" }).click();
    await expect(page).toHaveURL(/\/rules#visit$/);
    await expect(
      page.getByRole("heading", { name: "Your visit" }),
    ).toBeInViewport();
  });

  test("fits a small phone without scrolling sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
  });
});

test("the not-found page links home", async ({ page }) => {
  await page.goto("/nonexistent-page");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("404");
  await expect(
    page.getByRole("link", { name: "Go to the practice field home page" }),
  ).toHaveAttribute("href", "/");
});
