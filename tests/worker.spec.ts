import { test, expect } from "@playwright/test";
import { handleInterest } from "../worker/interest";

// The Worker's side of the interest form, with Cloudflare and Slack faked.

const WEBHOOK = "https://hooks.slack.example/services/test";
const env = { TURNSTILE_SECRET: "secret", SLACK_INTEREST_WEBHOOK_URL: WEBHOOK };
const form = {
  name: " Pat Example ",
  email: "pat@team.example",
  team: "9999",
  knows: "",
  message: "Hi! <!channel> see <https://bad.example|this> & more",
  token: "token",
};

const realFetch = globalThis.fetch;
let calls: { url: string; body: any }[];
let human: () => Response | Promise<Response>;
let slack: () => Response | Promise<Response>;

test.beforeEach(() => {
  calls = [];
  human = () => Response.json({ success: true });
  slack = () => new Response("ok");
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, body: JSON.parse(init.body as string) });
    return url === WEBHOOK ? slack() : human();
  }) as typeof fetch;
});
test.afterEach(() => {
  globalThis.fetch = realFetch;
});

const post = (body: unknown, from: object = env) =>
  handleInterest(
    new Request("https://site.example/api/interest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
    from,
  );

test("checks the visitor, then posts to Slack", async () => {
  expect((await post(form)).status).toBe(200);
  expect(calls.map((call) => call.url)).toEqual([
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    WEBHOOK,
  ]);
  expect(calls[0].body).toEqual({ secret: "secret", response: "token" });
  const { text, blocks } = calls[1].body;
  expect(text).toBe("Practice field interest from Pat Example");
  expect(blocks).toHaveLength(1);
  const [facts, message] = blocks[0].elements;
  const shown = facts.elements.map((element: any) => element.text).join("");
  expect(shown).toBe("Pat Example\npat@team.example\nTeam: 9999");
  const links = facts.elements.filter((element: any) => element.url);
  expect(links.map((link: any) => link.url)).toEqual([
    "mailto:pat@team.example?subject=Using%20the%20practice%20field",
    "https://www.thebluealliance.com/team/9999",
  ]);
  // Literal text, so Slack makes no mention or link of it.
  expect(message).toEqual({
    type: "rich_text_quote",
    elements: [{ type: "text", text: form.message }],
  });
});

test("posts only what was filled in", async () => {
  const phone = "650.555.0100 x12";
  await post({ ...form, phone, email: "", knows: "Team 9998" });
  const [facts] = calls[1].body.blocks[0].elements;
  const shown = facts.elements.map((element: any) => element.text).join("");
  expect(shown).toBe(
    `Pat Example\nPhone: +1 (650) 555-0100 x12\nTeam: 9999\nKnows: Team 9998`,
  );
});

test("takes a phone number or an email address, but not neither", async () => {
  expect((await post({ ...form, email: "", phone: " " })).status).toBe(400);
  const phone = "650-555-0100";
  expect((await post({ ...form, email: "", phone })).status).toBe(200);
  const [facts] = calls[1].body.blocks[0].elements;
  const shown = facts.elements.map((element: any) => element.text).join("");
  expect(shown).toBe(`Pat Example\nPhone: +1 (650) 555-0100\nTeam: 9999`);
});

test("takes a short phone number with a country code", async () => {
  const phone = "+298 555 010";
  expect((await post({ ...form, phone })).status).toBe(200);
});

test("an email address can't add to its link", async () => {
  await post({ ...form, email: "a?bcc=x%26@team.example" });
  const [facts] = calls[1].body.blocks[0].elements;
  expect(facts.elements[2].url).toBe(
    "mailto:a%3Fbcc%3Dx%2526@team.example?subject=Using%20the%20practice%20field",
  );
});

test("escapes the name in the notification", async () => {
  await post({ ...form, name: "<!channel>" });
  expect(calls[1].body.text).toBe(
    "Practice field interest from &lt;!channel&gt;",
  );
});

test("counts a line break once", async () => {
  const message = "x\r\n".repeat(1000).trim();
  expect((await post({ ...form, message })).status).toBe(200);
});

test("refuses bad input before calling anyone", async () => {
  for (const body of [
    "not json",
    "null",
    {},
    { ...form, name: "  " },
    { ...form, message: "" },
    { ...form, message: "x".repeat(2001) },
    { ...form, email: "nope" },
    { ...form, email: "a@b.example|<!channel>" },
    { ...form, phone: "555" },
    { ...form, phone: "555-0100" },
    { ...form, phone: "555-0100 x123" },
    { ...form, phone: "+1 (650) 555-010" },
    { ...form, phone: "+1 (650) 555-01009" },
    { ...form, team: " " },
    { ...form, team: "abc" },
    { ...form, team: "123456" },
    { ...form, name: 5 },
  ]) {
    expect((await post(body)).status, JSON.stringify(body)).toBe(400);
  }
  const huge = { ...form, message: "x".repeat(30_000) };
  expect((await post(huge)).status).toBe(413);
  expect((await post({ ...form, token: undefined })).status).toBe(403);
  expect(calls).toHaveLength(0);
});

test("doesn't post when the human check fails or is down", async () => {
  human = () => Response.json({ success: false, "error-codes": ["bad"] });
  expect((await post(form)).status).toBe(403);
  human = () => Promise.reject(new Error("down"));
  expect((await post(form)).status).toBe(502);
  expect(calls.some((call) => call.url === WEBHOOK)).toBe(false);
});

test("reports a failure when Slack refuses or is down", async () => {
  slack = () => new Response("no_service", { status: 404 });
  expect((await post(form)).status).toBe(502);
  slack = () => Promise.reject(new Error("down"));
  expect((await post(form)).status).toBe(502);
});

test("fails when a secret is missing", async () => {
  expect((await post(form, { TURNSTILE_SECRET: "secret" })).status).toBe(503);
  expect(calls).toHaveLength(0);
});

test("the site hands the form's path to the Worker", async ({ request }) => {
  const get = await request.get("/api/interest");
  expect(get.status()).toBe(405);
  expect(get.headers()["cache-control"]).toBe("no-store");
  const typed = await request.post("/api/interest", { form: { name: "x" } });
  expect(typed.status()).toBe(415);
});

test("the site hands team lookups to the Worker", async ({ request }) => {
  for (const path of ["/api/team/", "/api/team/abc", "/api/team/123456"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(await response.json()).toEqual({ error: "invalid" });
  }
  expect((await request.post("/api/team/9999")).status()).toBe(405);
});
