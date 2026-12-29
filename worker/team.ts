// Looks up an FRC team number on The Blue Alliance, so the form can show whose
// it is. https://www.thebluealliance.com/apidocs/v3
//
// Answers are kept in Cloudflare's cache, and a limiter caps how often a number
// that isn't there is asked for. Nothing depends on an answer: without one, the
// form and its Slack message only lack the team's name.

import { TEAM_PATH, isTeamNumber } from "../app/interest";
import miles from "./drive-miles.json" with { type: "json" };

export interface TeamEnv {
  // A read key, a secret set on the production Worker only.
  TBA_AUTH_KEY?: string;
  // "ratelimits" in wrangler.jsonc.
  TEAM_LOOKUPS?: {
    limit(options: { key: string }): Promise<{ success: boolean }>;
  };
}

export interface Team {
  name: string;
  /** Such as "Palo Alto, California". Empty if not known. */
  town: string;
  /** From the field by car. Only known for California. */
  miles?: number;
}

const TIMEOUT_MS = 3_000;
const FOUND_SECONDS = 24 * 60 * 60;
// Shorter: new teams get their numbers in the fall.
const NOT_FOUND_SECONDS = 60 * 60;

const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

function toTeam(record: Record<string, unknown>): Team {
  const city = text(record.city);
  const state = text(record.state_prov);
  const country = text(record.country);
  const distances: Record<string, number | undefined> = miles;
  return {
    name: text(record.nickname),
    town: [city, state, country === "USA" ? "" : country]
      .filter(Boolean)
      .join(", "),
    miles:
      state === "California" || state === "CA"
        ? (distances[text(record.postal_code).slice(0, 5)] ??
          // Some towns there are in capitals.
          distances[city.toLowerCase()])
        : undefined,
  };
}

/** Null if no team has the number. Undefined if there's no telling. */
export async function findTeam(
  number: string,
  env: TeamEnv,
): Promise<Team | null | undefined> {
  if (!env.TBA_AUTH_KEY || !env.TEAM_LOOKUPS) return undefined;
  const url = `https://www.thebluealliance.com/api/v3/team/frc${Number(number)}`;
  try {
    const cache = (caches as unknown as { default: Cache }).default;
    const cached = await cache.match(url);
    if (cached) return (await cached.json()) as Team | null;

    const { success } = await env.TEAM_LOOKUPS.limit({ key: "tba" });
    if (!success) {
      console.error("Team lookup: over the limit");
      return undefined;
    }
    const response = await fetch(url, {
      headers: { "X-TBA-Auth-Key": env.TBA_AUTH_KEY },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // An unread body would hold its connection open.
    if (!response.ok) await response.body?.cancel();
    if (!response.ok && response.status !== 404) {
      console.error(
        `Team lookup: The Blue Alliance answered ${response.status}`,
      );
      return undefined;
    }
    const team = response.ok
      ? toTeam((await response.json()) as Record<string, unknown>)
      : null;
    const seconds = team ? FOUND_SECONDS : NOT_FOUND_SECONDS;
    await cache.put(
      url,
      Response.json(team, {
        headers: { "Cache-Control": `max-age=${seconds}` },
      }),
    );
    return team;
  } catch (error) {
    // Only the kind of error, as in interest.ts.
    console.error(
      `Team lookup: ${error instanceof Error ? error.name : "unknown error"}`,
    );
    return undefined;
  }
}

/** Answers /api/team/8048 with the team's name, or null if there's no such team. */
export async function handleTeam(
  request: Request,
  env: TeamEnv,
): Promise<Response> {
  const reply = (status: number, body: object, headers?: HeadersInit) =>
    Response.json(body, {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        ...headers,
      },
    });
  if (request.method !== "GET") {
    return reply(405, { error: "method" }, { Allow: "GET" });
  }
  const number = new URL(request.url).pathname.slice(TEAM_PATH.length);
  if (!isTeamNumber(number)) return reply(404, { error: "invalid" });
  const team = await findTeam(number, env);
  if (team === undefined) return reply(503, { error: "unavailable" });
  return reply(
    200,
    { name: team && team.name },
    { "Cache-Control": `max-age=${NOT_FOUND_SECONDS}` },
  );
}
