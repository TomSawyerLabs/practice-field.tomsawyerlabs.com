// Receives the interest form (interest.ts), looks up team numbers for it
// (team.ts), and serves the site's video. Safari only plays a video from a
// server that answers byte-range requests, and Workers static assets sends the
// whole file instead. Every other path is a static asset and never reaches this
// ("run_worker_first" in wrangler.jsonc).

import { INTEREST_PATH, TEAM_PATH } from "../app/interest";
import { handleInterest, type InterestEnv } from "./interest";
import { handleTeam } from "./team";

interface Env extends InterestEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === INTEREST_PATH) return handleInterest(request, env);
    if (pathname.startsWith(TEAM_PATH)) return handleTeam(request, env);

    const asset = await env.ASSETS.fetch(request);
    if (asset.status !== 200) return asset;

    const headers = new Headers(asset.headers);
    headers.set("Accept-Ranges", "bytes");

    // One range only. A server may answer anything else with the whole file.
    const range = /^bytes=(\d*)-(\d*)$/.exec(
      request.headers.get("Range") ?? "",
    );
    const ifRange = request.headers.get("If-Range");
    if (
      request.method !== "GET" ||
      !range ||
      (!range[1] && !range[2]) ||
      (ifRange && ifRange !== headers.get("ETag"))
    ) {
      return new Response(asset.body, { headers });
    }

    const file = await asset.arrayBuffer();
    const size = file.byteLength;
    // "bytes=-500" is the last 500 bytes.
    const start = range[1]
      ? Number(range[1])
      : Math.max(0, size - Number(range[2]));
    const end =
      range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;

    if (start > end) {
      headers.set("Content-Range", `bytes */${size}`);
      headers.delete("Content-Length");
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(file.slice(start, end + 1), { status: 206, headers });
  },
};
