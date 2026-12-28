import { test, expect } from "@playwright/test";
import { TEAMS } from "../app/content/teams";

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

  test("gives new teams an email address", async ({ page }) => {
    await expect(
      page.getByRole("link", { name: "greg@churrobots.org" }),
    ).toHaveAttribute("href", "mailto:greg@churrobots.org");
  });

  test("lists the teams, each opening its own site", async ({ page }) => {
    const teams = page.locator("#teams .team-list").getByRole("link");
    await expect(teams).toHaveCount(TEAMS.length);
    for (const [index, { number, name, url }] of TEAMS.entries()) {
      const team = teams.nth(index);
      await expect(team).toHaveAccessibleName(
        new RegExp(`^${number} ${name} .*new tab`),
      );
      await expect(team).toHaveAttribute("href", url);
      await expect(team).toHaveAttribute("target", "_blank");
      const logo = team.locator("img").filter({ visible: true });
      await expect(logo).toHaveCount(1);
      await logo.scrollIntoViewIfNeeded();
      await expect
        .poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
    }
  });

  test("shows Antares's gold star only in dark mode", async ({ page }) => {
    const antares = page.locator('.team[href="https://team6962.com/"]');
    const blue = antares.locator(".team-logo-on-light");
    const gold = antares.locator(".team-logo-on-dark");
    await page.emulateMedia({ colorScheme: "light" });
    await expect(blue).toBeVisible();
    await expect(gold).toBeHidden();
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(gold).toBeVisible();
    await expect(blue).toBeHidden();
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
    await expect(clip).not.toHaveAttribute("controls");
    await expect(clip).toHaveAttribute("loop", "");
    await expect(clip).toHaveAttribute("playsinline", "");
    await expect(clip).toHaveAttribute("preload", "none");
    await expect(clip).toHaveJSProperty("muted", true);
    for (const name of ["src", "poster"]) {
      const url = await clip.getAttribute(name);
      expect((await page.request.get(url!)).ok()).toBe(true);
    }
    const toggle = page.getByRole("button", { name: /^(Play|Pause) video$/ });
    await expect(toggle).toBeVisible();
    await expect(toggle).not.toHaveAttribute("title");
  });

  test("does not autoplay when reduced motion is preferred", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const clip = page.getByLabel(/Two robots practicing/);
    await clip.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await expect(clip).toHaveJSProperty("paused", true);
    await expect(
      page.getByRole("button", { name: "Play video" }),
    ).toBeVisible();
  });

  test("keeps the video button in sync with play and pause", async ({
    page,
  }) => {
    const clip = page.getByLabel(/Two robots practicing/);
    await clip.scrollIntoViewIfNeeded();

    const supportsH264 = await page.evaluate(() =>
      Boolean(
        document
          .createElement("video")
          .canPlayType('video/mp4; codecs="avc1.42E01E"'),
      ),
    );

    if (supportsH264) {
      const pauseButton = page.getByRole("button", { name: "Pause video" });
      await expect(pauseButton).toBeVisible();
      await expect(clip).toHaveJSProperty("paused", false);

      await pauseButton.click();
      await expect(clip).toHaveJSProperty("paused", true);
      const playButton = page.getByRole("button", { name: "Play video" });
      await expect(playButton).toBeVisible();

      await playButton.click();
      await expect(pauseButton).toBeVisible();
      await expect(clip).toHaveJSProperty("paused", false);
    } else {
      // Browsers without H.264 (e.g. bundled Chromium): verify the button still
      // stays driven by the video's play and pause events.
      await clip.evaluate((v: HTMLVideoElement) => {
        Object.defineProperty(v, "paused", {
          value: false,
          configurable: true,
        });
        v.dispatchEvent(new Event("play"));
      });
      await expect(
        page.getByRole("button", { name: "Pause video" }),
      ).toBeVisible();
      await clip.evaluate((v: HTMLVideoElement) => {
        Object.defineProperty(v, "paused", { value: true, configurable: true });
        v.dispatchEvent(new Event("pause"));
      });
      await expect(
        page.getByRole("button", { name: "Play video" }),
      ).toBeVisible();
    }
  });

  test("falls back to the still when autoplay is blocked", async ({ page }) => {
    await page.addInitScript(() => {
      HTMLMediaElement.prototype.play = () =>
        Promise.reject(new DOMException("Blocked", "NotAllowedError"));
    });
    await page.goto("/");
    const clip = page.getByLabel(/Two robots practicing/);
    await clip.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await expect(clip).toHaveJSProperty("paused", true);
    await expect(
      page.getByRole("button", { name: "Play video" }),
    ).toBeVisible();
  });

  test("defers loading the video on a phone's first view", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName === "webkit",
      "Playwright's WebKit doesn't report video requests",
    );
    const mp4Requests: string[] = [];
    page.on("request", (req) => {
      if (req.url().endsWith(".mp4")) mp4Requests.push(req.url());
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    // Long enough for the script to start and, if it were going to, ask for it.
    await page.waitForTimeout(1500);
    expect(mp4Requests).toHaveLength(0);
    // It does ask once the clip is in view.
    await page.getByLabel(/Two robots practicing/).scrollIntoViewIfNeeded();
    await expect.poll(() => mp4Requests.length).toBeGreaterThan(0);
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
