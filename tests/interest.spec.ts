import { test, expect, type Page } from "@playwright/test";

// The interest form, with Turnstile and the Worker faked. worker.spec.ts tests
// the Worker's side.

const TURNSTILE = "https://challenges.cloudflare.com/**";

async function fakeTurnstile(page: Page, answer: string) {
  await page.route(TURNSTILE, (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `window.turnstile = {
        render(_, options) { setTimeout(() => ${answer}, 50); return "w"; },
        remove() {},
      };`,
    }),
  );
}

async function fill(page: Page) {
  await page.getByLabel("Mentor’s name").fill("Pat Example");
  await page.getByLabel("Mentor’s email").fill("pat@team.example");
  await page.getByLabel("Message").fill("Hello");
}

const send = (page: Page) => page.getByRole("button", { name: "Send" });

test.beforeEach(async ({ page }) => {
  await fakeTurnstile(page, 'options.callback("token")');
  await page.goto("/");
  await expect(send(page)).toBeEnabled();
});

test("sends what was typed and says so", async ({ page }) => {
  let body: unknown;
  await page.route("**/api/interest", (route) => {
    body = route.request().postDataJSON();
    return route.fulfill({ json: { ok: true } });
  });
  await fill(page);
  await page.getByLabel("Mentor’s phone number").fill("(650) 555-0100");
  await page.getByLabel("FRC team number").fill("9999");
  await send(page).click();
  await expect(page.getByText("Message sent.")).toBeVisible();
  await expect(page.locator(".interest-sent")).toBeFocused();
  expect(body).toEqual({
    name: "Pat Example",
    email: "pat@team.example",
    phone: "(650) 555-0100",
    team: "9999",
    knows: "",
    message: "Hello",
    token: "token",
  });
});

test("points out missing and invalid fields", async ({ page }) => {
  await send(page).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(
    page.getByText("Enter an email address or a phone number."),
  ).toBeVisible();
  await expect(page.getByText("Enter a message.")).toBeVisible();
  await expect(page.getByLabel("Mentor’s name")).toBeFocused();
  await fill(page);
  await page.getByLabel("Mentor’s phone number").fill("555");
  await page.getByLabel("FRC team number").fill("abc");
  await send(page).click();
  await expect(page.getByText("Enter a full phone number.")).toBeVisible();
  await expect(page.getByText("Enter only the number.")).toBeVisible();
});

test("takes a phone number instead of an email address", async ({ page }) => {
  let body: any;
  await page.route("**/api/interest", (route) => {
    body = route.request().postDataJSON();
    return route.fulfill({ json: { ok: true } });
  });
  await fill(page);
  await page.getByLabel("Mentor’s email").fill("");
  await send(page).click();
  const either = page.getByText("Enter an email address or a phone number.");
  await expect(either).toBeVisible();
  expect(body).toBeUndefined();
  const phone = page.getByLabel("Mentor’s phone number");
  await phone.click();
  await phone.pressSequentially("650-555-0100");
  await expect(either).toBeHidden();
  await expect(phone).toHaveValue("650-555-0100");
  for (const field of [phone, page.getByLabel("Mentor’s email")]) {
    await expect(field).toHaveAccessibleDescription(/a phone number, or both/);
  }
  await send(page).click();
  await expect(page.getByText("Message sent.")).toBeVisible();
  expect(body).toMatchObject({ email: "", phone: "650-555-0100" });
});

test("keeps an email mistake showing while a phone number is typed", async ({
  page,
}) => {
  await page.getByLabel("Mentor’s email").fill("pat");
  await page.getByLabel("Mentor’s phone number").click();
  const mistake = page.getByText("Enter a full email address.");
  await expect(mistake).toBeVisible();
  await page.keyboard.type("650-555-0100");
  await expect(mistake).toBeVisible();
});

test("doesn't take spaces for an answer", async ({ page }) => {
  await fill(page);
  await page.getByLabel("Mentor’s name").fill("   ");
  await send(page).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
});

test("sends the first click after a mistake", async ({ page }) => {
  // The mistake shows as the click leaves the field; the button mustn't move.
  await page.getByLabel("FRC team number").fill("abc");
  await send(page).click();
  await expect(page.getByText("Enter only the number.")).toBeVisible();
  await expect(page.getByText("Enter your name.")).toBeVisible();
});

test("keeps the message and offers the address when it fails", async ({
  page,
}) => {
  let status = 502;
  await page.route("**/api/interest", (route) =>
    route.fulfill({ status, json: {} }),
  );
  await fill(page);
  await send(page).click();
  const failed = page.locator("#interest").getByRole("alert");
  await expect(failed).toContainText("didn’t send");
  await expect(failed.getByRole("link")).toHaveAttribute(
    "href",
    "mailto:greg@churrobots.org",
  );
  await expect(page.getByLabel("Message")).toHaveValue("Hello");
  status = 200;
  await send(page).click();
  await expect(page.getByText("Message sent.")).toBeVisible();
});

test("doesn't send when the human check fails", async ({ page }) => {
  await page.unroute(TURNSTILE);
  await fakeTurnstile(page, 'options["error-callback"]()');
  let sends = 0;
  await page.route("**/api/interest", (route) => {
    sends++;
    return route.fulfill({ json: { ok: true } });
  });
  await fill(page);
  await send(page).click();
  await expect(page.locator("#interest").getByRole("alert")).toContainText(
    "didn’t send",
  );
  expect(sends).toBe(0);
});

test("loads the human check only once someone starts the form", async ({
  page,
}) => {
  const script = page.locator('script[src*="challenges.cloudflare.com"]');
  await expect(script).toHaveCount(0);
  await page.getByLabel("Message").focus();
  await expect(script).toHaveCount(1);
});
