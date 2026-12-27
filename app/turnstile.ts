// Cloudflare Turnstile, the human check on the interest form. Its script loads
// once someone starts on the form, not on every visit.
// https://developers.cloudflare.com/turnstile/

import { SITE } from "~/site";

interface Turnstile {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      appearance: "interaction-only";
      size: "flexible";
      callback: (token: string) => void;
      "error-callback": () => boolean;
      "timeout-callback": () => void;
      "unsupported-callback": () => void;
    },
  ): string | undefined;
  remove(widget: string): void;
}

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const SCRIPT =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

// The real widget allows only the production hostname. Everywhere else uses
// Cloudflare's public test key, which always passes, and whose tokens the
// production secret refuses.
const PRODUCTION_KEY = "0x4AAAAAAHDxbKqWhPscOOtj";
const TEST_KEY = "1x00000000000000000000AA";

let loading: Promise<Turnstile> | undefined;

export function loadTurnstile(): Promise<Turnstile> {
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.onload = () =>
      window.turnstile
        ? resolve(window.turnstile)
        : reject(new Error("Turnstile didn't start"));
    script.onerror = () => {
      script.remove();
      reject(new Error("Turnstile didn't load"));
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    loading = undefined; // So the next try loads it again.
    throw error;
  });
  return loading;
}

/**
 * A fresh single-use token. Shows a checkbox in `container` only if Cloudflare
 * wants one ticked. Tokens expire after five minutes, so ask when sending.
 */
export async function humanToken(container: HTMLElement): Promise<string> {
  const turnstile = await loadTurnstile();
  let widget: string | undefined;
  try {
    return await new Promise<string>((resolve, reject) => {
      const fail = () => reject(new Error("The human check failed"));
      widget = turnstile.render(container, {
        sitekey: location.origin === SITE.url ? PRODUCTION_KEY : TEST_KEY,
        appearance: "interaction-only",
        size: "flexible",
        callback: resolve,
        "error-callback": () => {
          fail();
          return true;
        },
        "timeout-callback": fail,
        "unsupported-callback": fail,
      });
      if (widget === undefined) fail();
    });
  } finally {
    if (widget !== undefined) turnstile.remove(widget);
  }
}
