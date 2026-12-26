import { test, expect } from "@playwright/test";

// The built site as Workers static assets serves it (`bun run preview`, which
// is `wrangler dev` with wrangler.jsonc and public/_headers).

test("serves the home page with the security headers", async ({ request }) => {
  const response = await request.get("/");
  expect(response.status()).toBe(200);
  const headers = response.headers();
  expect(headers["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["strict-transport-security"]).toMatch(/^max-age=\d+/);
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
});

test("answers an unknown path with the not-found page and a 404", async ({
  request,
}) => {
  for (const path of ["/nonexistent-page", "/deep/nonexistent-page"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(await response.text(), path).toContain("<h1>404</h1>");
  }
});

test("revalidates assets, so a missing one's 404 isn't kept", async ({
  request,
}) => {
  // public/_headers explains why /assets/ isn't cached as immutable.
  const html = await (await request.get("/")).text();
  const asset = html.match(/\/assets\/[^"]+\.js/)?.[0];
  expect(asset).toBeDefined();
  const found = await request.get(asset!);
  expect(found.status()).toBe(200);
  expect(found.headers()["cache-control"]).toContain("max-age=0");
  const etag = found.headers()["etag"];
  expect(etag).toBeTruthy();
  const revalidated = await request.get(asset!, {
    headers: { "If-None-Match": etag! },
  });
  expect(revalidated.status()).toBe(304);

  const missing = await request.get("/assets/does-not-exist.js");
  expect(missing.status()).toBe(404);
  expect(missing.headers()["cache-control"]).not.toContain("immutable");
  expect(missing.headers()["cache-control"]).toContain("max-age=0");
});

test("redirects to URLs without .html or a trailing slash", async ({
  request,
}) => {
  const response = await request.get("/index.html", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(new URL(response.headers()["location"]!, "http://x").pathname).toBe(
    "/",
  );
});

test("answers byte-range requests for the video", async ({ request }) => {
  // Safari doesn't play a video without them.
  const html = await (await request.get("/")).text();
  const video = html.match(/\/assets\/[^"]+\.mp4/)?.[0];
  expect(video).toBeDefined();
  const whole = await request.get(video!);
  expect(whole.status()).toBe(200);
  expect(whole.headers()["accept-ranges"]).toBe("bytes");
  expect(whole.headers()["x-content-type-options"]).toBe("nosniff");
  const file = await whole.body();
  const size = file.length;

  for (const [range, start, end] of [
    ["bytes=0-1", 0, 1],
    [`bytes=${size - 10}-`, size - 10, size - 1],
    ["bytes=-10", size - 10, size - 1],
    [`bytes=5-${size + 5}`, 5, size - 1],
  ] as const) {
    const part = await request.get(video!, { headers: { Range: range } });
    expect(part.status(), range).toBe(206);
    expect(part.headers()["content-range"], range).toBe(
      `bytes ${start}-${end}/${size}`,
    );
    expect(
      (await part.body()).equals(file.subarray(start, end + 1)),
      range,
    ).toBe(true);
  }

  const past = await request.get(video!, {
    headers: { Range: `bytes=${size}-` },
  });
  expect(past.status()).toBe(416);
});

test("doesn't serve _headers itself", async ({ request }) => {
  expect((await request.get("/_headers")).status()).toBe(404);
});
