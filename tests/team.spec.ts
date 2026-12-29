import { test, expect } from "@playwright/test";
import { handleInterest } from "../worker/interest";
import { handleTeam } from "../worker/team";

// The Worker's team lookup, with The Blue Alliance and Cloudflare's cache and
// rate limiter faked.

const WEBHOOK = "https://hooks.slack.example/services/test";
const record = {
  nickname: "Example Robotics",
  city: "San Jose",
  state_prov: "California",
  country: "USA",
  postal_code: null as string | null,
};

const realFetch = globalThis.fetch;
const realCaches = globalThis.caches;
let kept: Map<string, Response>;
let asked: { url: string; key: string | null }[];
let posted: any;
let allowed: boolean;
let answer: () => Response | Promise<Response>;

const env = {
  TBA_AUTH_KEY: "key",
  TEAM_LOOKUPS: { limit: async () => ({ success: allowed }) },
};

test.beforeEach(() => {
  kept = new Map();
  asked = [];
  posted = undefined;
  allowed = true;
  answer = () => Response.json(record);
  (globalThis as any).caches = {
    default: {
      match: async (url: string) => kept.get(url)?.clone(),
      put: async (url: string, response: Response) =>
        void kept.set(url, response),
    },
  };
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    if (url === WEBHOOK) {
      posted = JSON.parse(init.body as string);
      return new Response("ok");
    }
    if (url.includes("siteverify")) return Response.json({ success: true });
    asked.push({ url, key: new Headers(init.headers).get("X-TBA-Auth-Key") });
    return answer();
  }) as typeof fetch;
});
test.afterEach(() => {
  globalThis.fetch = realFetch;
  (globalThis as any).caches = realCaches;
});

const look = (number: string, from: object = env) =>
  handleTeam(new Request(`https://site.example/api/team/${number}`), from);

test("answers with the team's name, and asks only once", async () => {
  for (const number of ["9999", "9999", "09999"]) {
    const response = await look(number);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ name: "Example Robotics" });
  }
  expect(asked).toEqual([
    { url: "https://www.thebluealliance.com/api/v3/team/frc9999", key: "key" },
  ]);
});

test("remembers, for less time, that there's no such team", async () => {
  await look("9999");
  answer = () => Response.json({ Error: "no" }, { status: 404 });
  for (let i = 0; i < 2; i++) {
    expect(await (await look("9998")).json()).toEqual({ name: null });
  }
  expect(asked).toHaveLength(2);
  const ages = [...kept.values()].map((response) =>
    response.headers.get("Cache-Control"),
  );
  expect(ages).toEqual(["max-age=86400", "max-age=3600"]);
});

test("doesn't ask when over the limit, but still answers from the cache", async () => {
  await look("9999");
  allowed = false;
  expect((await look("9998")).status).toBe(503);
  expect((await look("9999")).status).toBe(200);
  expect(asked).toHaveLength(1);
});

test("keeps no failure", async () => {
  answer = () => new Response("down", { status: 500 });
  expect((await look("9999")).status).toBe(503);
  answer = () => Promise.reject(new Error("down"));
  const failed = await look("9999");
  expect(failed.status).toBe(503);
  expect(failed.headers.get("Cache-Control")).toBe("no-store");
  expect(kept.size).toBe(0);
  answer = () => Response.json(record);
  expect((await look("9999")).status).toBe(200);
});

test("asks nobody without a key", async () => {
  expect((await look("9999", {})).status).toBe(503);
  expect(asked).toHaveLength(0);
});

async function slackShows(from: object = env): Promise<string> {
  const response = await handleInterest(
    new Request("https://site.example/api/interest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Pat",
        email: "pat@team.example",
        team: "9999",
        message: "Hi",
        token: "token",
      }),
    }),
    {
      TURNSTILE_SECRET: "secret",
      SLACK_INTEREST_WEBHOOK_URL: WEBHOOK,
      ...from,
    },
  );
  expect(response.status).toBe(200);
  const [facts] = posted.blocks[0].elements;
  const shown = facts.elements.map((element: any) => element.text).join("");
  return shown.replace("Pat\npat@team.example\n", "");
}

test("tells Slack the team's name, town, and distance", async () => {
  // By town, then by ZIP code.
  expect(await slackShows()).toMatch(
    /^Team: 9999 Example Robotics\nTown: San Jose, California \(about \d\d mi by car\)$/,
  );
  kept.clear();
  answer = () =>
    Response.json({ ...record, city: "Woodside", postal_code: "94062" });
  expect(await slackShows()).toMatch(/Woodside, California \(about \d\d mi/);
  // The Blue Alliance has some states shortened, and some towns in capitals.
  kept.clear();
  answer = () =>
    Response.json({ ...record, city: "SAN JOSE", state_prov: "CA" });
  expect(await slackShows()).toMatch(/SAN JOSE, CA \(about \d\d mi/);
});

test("tells Slack no distance from outside California", async () => {
  answer = () =>
    Response.json({ ...record, city: "Fremont", state_prov: "Ohio" });
  expect(await slackShows()).toMatch(/\nTown: Fremont, Ohio$/);
  kept.clear();
  answer = () =>
    Response.json({
      nickname: "Example Robotics",
      city: "Toronto",
      state_prov: "Ontario",
      country: "Canada",
    });
  expect(await slackShows()).toMatch(/\nTown: Toronto, Ontario, Canada$/);
});

test("posts to Slack whether or not the team is found", async () => {
  answer = () => new Response("down", { status: 500 });
  expect(await slackShows()).toBe("Team: 9999");
  answer = () => Response.json({ Error: "no" }, { status: 404 });
  expect(await slackShows()).toBe("Team: 9999 (not on The Blue Alliance)");
});
