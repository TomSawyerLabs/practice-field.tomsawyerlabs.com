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
  await page.getByLabel("FRC team number").fill("9999");
  await page.getByLabel("Mentor’s email").fill("pat@team.example");
  await page.getByLabel("Message").fill("Hello");
}

const send = (page: Page) => page.getByRole("button", { name: "Send" });

test.beforeEach(async ({ page }) => {
  await fakeTurnstile(page, 'options.callback("token")');
  // No answer, as when The Blue Alliance is down.
  await page.route("**/api/team/*", (route) => route.fulfill({ status: 503 }));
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
  await send(page).click();
  await expect(page.getByText("Message sent.")).toBeVisible();
  await expect(page.locator(".interest-sent")).toBeFocused();
  expect(body).toEqual({
    name: "Pat Example",
    email: "pat@team.example",
    phone: "+1 (650) 555-0100",
    team: "9999",
    knows: "",
    message: "Hello",
    token: "token",
  });
});

test("points out missing and invalid fields", async ({ page }) => {
  await send(page).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(page.getByText("Enter your team number.")).toBeVisible();
  await expect(page.getByText("Enter an email or phone number.")).toBeVisible();
  await expect(page.getByText("Enter a message.")).toBeVisible();
  await expect(page.getByLabel("Mentor’s name")).toBeFocused();
  await fill(page);
  await page.getByLabel("Mentor’s phone number").fill("650-555-010");
  await page.getByLabel("Mentor’s email").fill("pat");
  await send(page).click();
  await expect(page.getByText("Enter a full phone number.")).toBeVisible();
  await expect(page.getByText("Enter a full email address.")).toBeVisible();
});

test("shows what the answers look like", async ({ page }) => {
  await expect(page.getByLabel("FRC team number")).toHaveAttribute(
    "placeholder",
    "####",
  );
  await expect(page.getByLabel("Mentor’s email")).toHaveAttribute(
    "placeholder",
    "name@example.org",
  );
  await expect(page.getByLabel("Mentor’s phone number")).toHaveAttribute(
    "placeholder",
    "+1 (650) 555-0100",
  );
});

test("takes only a team number of up to five digits", async ({ page }) => {
  const team = page.getByLabel("FRC team number");
  await team.pressSequentially("a1b2 3-45");
  await expect(team).toHaveValue("12345");
  // One too many is refused wherever it's typed.
  await team.press("Home");
  await team.pressSequentially("9");
  await expect(team).toHaveValue("12345");
  // fill() enters it all at once, as a paste does.
  await team.fill("Team 9999");
  await expect(team).toHaveValue("9999");
  await team.fill("");
  await expect(team).toHaveValue("");
});

test("shows whose team number it is", async ({ page }) => {
  const asked: string[] = [];
  const names: Record<string, string> = {
    "9998": "The Example Robotics Team of a Very Long Name Indeed",
    "9999": "Example Robotics",
  };
  await page.route("**/api/team/*", (route) => {
    const number = route.request().url().split("/").pop()!;
    asked.push(number);
    return route.fulfill({ json: { name: names[number] ?? null } });
  });
  const team = page.getByLabel("FRC team number");
  const hint = page.locator(".field-team").getByRole("status");
  const height = async () =>
    (await page.locator(".field-team").boundingBox())!.height;
  const before = await height();
  await team.pressSequentially("9999");
  await expect(hint).toHaveText("Example Robotics");
  await expect(team).toHaveAccessibleDescription("Example Robotics");
  expect(asked).toEqual(["9999"]);
  // A long name doesn't move the rest of the form.
  await team.fill("9998");
  await expect(hint).toHaveText(names["9998"]);
  expect(await height()).toBeCloseTo(before);
  await team.fill("9");
  await expect(hint).toHaveText("Team not found. You can still send.");
  expect(await height()).toBeCloseTo(before);
  // It isn't left showing for another number.
  await team.fill("");
  await expect(hint).toBeEmpty();
  // An error takes its place until the field is left.
  await send(page).click();
  await expect(page.getByText("Enter your team number.")).toBeVisible();
  await team.pressSequentially("9999");
  await page.waitForResponse("**/api/team/9999");
  await expect(hint).toBeEmpty();
  await team.blur();
  await expect(hint).toHaveText("Example Robotics");
});

test("sends a team number that can't be found or looked up", async ({
  page,
}) => {
  await page.route("**/api/interest", (route) =>
    route.fulfill({ json: { ok: true } }),
  );
  const hint = page.locator(".field-team").getByRole("status");
  const lookup = page.waitForResponse("**/api/team/9999");
  await fill(page);
  expect((await lookup).status()).toBe(503);
  await expect(hint).toBeEmpty();
  await page.route("**/api/team/*", (route) =>
    route.fulfill({ json: { name: null } }),
  );
  await page.getByLabel("FRC team number").fill("9998");
  await expect(hint).toHaveText("Team not found. You can still send.");
  await send(page).click();
  await expect(page.getByText("Message sent.")).toBeVisible();
});

test("writes a US phone number the standard way", async ({ page }) => {
  const phone = page.getByLabel("Mentor’s phone number");
  const standard = "+1 (650) 555-0100";
  await phone.pressSequentially("6505");
  await expect(phone).toHaveValue("+1 (650) 5");
  for (const number of [
    "6505550100",
    "16505550100",
    "650.555.0100",
    standard,
    "call 650-abc555-0100",
    // One digit too many.
    "65055501009",
  ]) {
    await phone.fill("");
    await phone.pressSequentially(number);
    await expect(phone).toHaveValue(standard);
  }
  // fill() enters it all at once, as a paste or autofill does.
  for (const [pasted, shown] of [
    ["+16505550100", standard],
    ["650\u2011555\u20130100 (text)", standard],
    ["Cell: 650-555-0100 ext. 12", `${standard} x12`],
  ]) {
    await phone.fill(pasted);
    await expect(phone).toHaveValue(shown);
  }
  await phone.fill("");
  await phone.pressSequentially("6505550100 x12");
  await expect(phone).toHaveValue(`${standard} x12`);
});

test("leaves another country's phone number as typed", async ({ page }) => {
  const phone = page.getByLabel("Mentor’s phone number");
  for (const number of ["+44 20 7946 0000", "020 7946 0000"]) {
    await phone.fill("");
    await phone.pressSequentially(number);
    await expect(phone).toHaveValue(number);
  }
});

test("lets a phone number be edited anywhere", async ({ page }) => {
  const phone = page.getByLabel("Mentor’s phone number");
  const caret = () =>
    phone.evaluate((input: HTMLInputElement) => input.selectionStart);
  const moveTo = (position: number) =>
    phone.evaluate(
      (input: HTMLInputElement, at) => input.setSelectionRange(at, at),
      position,
    );
  await phone.pressSequentially("6505550100");
  // Past the ") ", which comes back.
  await moveTo("+1 (650) ".length);
  await phone.press("Backspace");
  await expect(phone).toHaveValue("+1 (655) 550-100");
  expect(await caret()).toBe("+1 (65".length);
  await phone.pressSequentially("a0");
  await expect(phone).toHaveValue("+1 (650) 555-0100");
  expect(await caret()).toBe("+1 (650".length);
  await phone.press("Delete");
  await expect(phone).toHaveValue("+1 (650) 550-100");
  await phone.pressSequentially("5");
  await expect(phone).toHaveValue("+1 (650) 555-0100");
  // The country code stays while there's a number.
  await moveTo("+1 (".length);
  await phone.press("Backspace");
  await phone.press("Backspace");
  await expect(phone).toHaveValue("+1 (650) 555-0100");
  await phone.press("End");
  for (let i = 0; i < 10; i++) await phone.press("Backspace");
  await expect(phone).toHaveValue("");
  // No "+" stays behind to make the next number another country's.
  await phone.press("1");
  await expect(phone).toHaveValue("+1");
  await phone.press("Backspace");
  await expect(phone).toHaveValue("");
  // A missing area code can be added in front.
  await phone.pressSequentially("5550100");
  await expect(phone).toHaveValue("+1 (555) 010-0");
  await moveTo(0);
  await phone.pressSequentially("650");
  await expect(phone).toHaveValue("+1 (650) 555-0100");
  for (const position of [0, 1]) {
    await moveTo(position);
    await phone.press("9");
    await expect(phone).toHaveValue("+1 (650) 555-0100");
  }
});

test("keeps the extension while the phone number is edited", async ({
  page,
}) => {
  const phone = page.getByLabel("Mentor’s phone number");
  await phone.fill("650-555-0100 x12");
  await phone.evaluate((input: HTMLInputElement) => {
    const end = "+1 (650) 555-0100".length;
    input.setSelectionRange(end, end);
  });
  for (let i = 0; i < 9; i++) await phone.press("Backspace");
  await expect(phone).toHaveValue("+1 (6 x12");
  await phone.pressSequentially("505550199");
  await expect(phone).toHaveValue("+1 (650) 555-0199 x12");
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
  const either = page.getByText("Enter an email or phone number.");
  await expect(either).toBeVisible();
  expect(body).toBeUndefined();
  const phone = page.getByLabel("Mentor’s phone number");
  await phone.click();
  await phone.pressSequentially("650-555-0100");
  await expect(either).toBeHidden();
  await expect(phone).toHaveValue("+1 (650) 555-0100");
  for (const field of [phone, page.getByLabel("Mentor’s email")]) {
    await expect(field).toHaveAccessibleDescription(/a phone number, or both/);
  }
  await send(page).click();
  await expect(page.getByText("Message sent.")).toBeVisible();
  expect(body).toMatchObject({ email: "", phone: "+1 (650) 555-0100" });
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
  await page.getByLabel("Mentor’s phone number").fill("555");
  await send(page).click();
  await expect(page.getByText("Enter a full phone number.")).toBeVisible();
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
