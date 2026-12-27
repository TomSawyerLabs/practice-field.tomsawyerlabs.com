// Receives the home page's interest form: checks that a person sent it
// (Cloudflare Turnstile), then posts it to a private Slack channel. Slack has
// the only copy, so anything but a confirmed post is reported as a failure, and
// the page offers the contact address instead. Nothing here logs what was sent.

import { parseInterest, type Interest } from "../app/interest";

export interface InterestEnv {
  // Secrets, set on the production Worker only. Previews have neither, so a
  // form sent from one always fails.
  TURNSTILE_SECRET?: string;
  SLACK_INTEREST_WEBHOOK_URL?: string;
}

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_BODY = 20_000;
const TIMEOUT_MS = 10_000;

function reply(status: number, error?: string, headers?: HeadersInit) {
  return Response.json(error ? { error } : { ok: true }, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
}

function postJson(url: string, body: unknown): Promise<Response> {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

// Only the kind of error: its message could hold the webhook URL, a secret.
function kind(error: unknown): string {
  return error instanceof Error ? error.name : "unknown error";
}

export async function handleInterest(
  request: Request,
  env: InterestEnv,
): Promise<Response> {
  if (request.method !== "POST") {
    return reply(405, "method", { Allow: "POST" });
  }
  if (!request.headers.get("Content-Type")?.startsWith("application/json")) {
    return reply(415, "type");
  }
  if (!env.TURNSTILE_SECRET || !env.SLACK_INTEREST_WEBHOOK_URL) {
    console.error(
      "Interest form: TURNSTILE_SECRET or SLACK_INTEREST_WEBHOOK_URL is not set",
    );
    return reply(503, "setup");
  }
  if (Number(request.headers.get("Content-Length")) > MAX_BODY) {
    return reply(413, "size");
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return reply(413, "size");
    body = JSON.parse(text);
  } catch {
    return reply(400, "invalid");
  }
  const interest = parseInterest(body);
  if (!interest) return reply(400, "invalid");
  const { token } = body as { token?: unknown };
  if (typeof token !== "string" || !token || token.length > 2048) {
    return reply(403, "human");
  }

  try {
    const response = await postJson(SITEVERIFY, {
      secret: env.TURNSTILE_SECRET,
      response: token,
    });
    const result = (await response.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };
    if (result.success !== true) {
      console.error(
        `Interest form: human check failed: ${result["error-codes"]?.join(", ")}`,
      );
      return reply(403, "human");
    }
  } catch (error) {
    console.error(`Interest form: human check unavailable: ${kind(error)}`);
    return reply(502, "human-unavailable");
  }

  try {
    const response = await postJson(
      env.SLACK_INTEREST_WEBHOOK_URL,
      slackMessage(interest),
    );
    if (!response.ok) {
      console.error(`Interest form: Slack answered ${response.status}`);
      return reply(502, "slack");
    }
  } catch (error) {
    console.error(`Interest form: Slack unavailable: ${kind(error)}`);
    return reply(502, "slack");
  }
  return reply(200);
}

/** Escapes Slack's control characters, so a name can't ping anyone. */
function escape(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function slackMessage(interest: Interest) {
  // Slack shows plain text as typed: no mentions, and no disguised links.
  const plain = (text: string) => ({ type: "plain_text", text, emoji: false });
  const facts = [
    `Name: ${interest.name}`,
    `Team: ${interest.team || "none given"}`,
    `Knows a team here: ${interest.knows || "none given"}`,
  ];
  return {
    // The notification.
    text: `Practice field interest from ${escape(interest.name)}`,
    unfurl_links: false,
    unfurl_media: false,
    blocks: [
      { type: "header", text: plain("Practice field interest") },
      { type: "section", text: plain(facts.join("\n")) },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          // parseInterest refuses an address with <, >, |, or &.
          text: `Email: <mailto:${interest.email}|${interest.email}>`,
          verbatim: true,
        },
      },
      { type: "section", text: plain(interest.message) },
    ],
  };
}
