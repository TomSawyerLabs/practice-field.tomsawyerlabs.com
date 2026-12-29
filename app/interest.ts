// The interest form's fields and limits. The form (InterestForm.tsx) and the
// Worker that receives it (worker/interest.ts) both check against these.

export const INTEREST_PATH = "/api/interest";
/** Followed by a team number. */
export const TEAM_PATH = "/api/team/";

export const LIMITS = {
  name: 100,
  email: 254,
  phone: 40,
  team: 5,
  knows: 200,
  message: 2000,
} as const;

export type InterestField = keyof typeof LIMITS;
export type Interest = Record<InterestField, string>;

// And an email address or a phone number.
const REQUIRED: readonly InterestField[] = ["name", "team", "message"];

// Loose on purpose: a reply is the real test of an address.
const EMAIL = /^[^\s@<>|&]+@[^\s@<>|&]+\.[^\s@<>|&]+$/;

export function isEmail(value: string): boolean {
  return EMAIL.test(value.trim());
}

/** Drops all but digits. */
export function cleanTeam(value: string): string {
  return value.replace(/\D/g, "");
}

/**
 * Drops all but digits and the marks people write between them. An "x" stays
 * after a full number, for an extension: without it, "555-0100x12" would turn
 * into a different number.
 */
function cleanPhone(value: string): string {
  const keep = (part: string) =>
    part.replace(/[\u2010-\u2015\u2212]/g, "-").replace(/[^\d\s()+./-]/g, "");
  // Not the "x" inside a word, such as "text". A number formatPhone wrote keeps
  // its extension even while too few digits are left.
  const extended =
    /^((?:\D*\d){7}(?:.*?[^a-z])??|\+1 [\d() -]*)(?:ext|x)(.*)$/is.exec(value);
  if (!extended) return keep(value).trimStart();
  const [, number, extension] = extended;
  return `${keep(number).trimStart()}x${extension.replace(/\D/g, "")}`;
}

/**
 * Writes a US number, or the start of one, as +1 (650) 555-0100. Another
 * country's number, which starts with a "+" or a 0 or is too long for the US,
 * stays as typed. Undefined if a US number has too many digits.
 */
export function formatPhone(
  value: string,
  previous?: string,
): string | undefined {
  const phone = cleanPhone(value);
  // What's left after deleting the only digit. A "+" left behind would turn the
  // next number typed into another country's.
  if (phone === "+1 (" || (phone === "+" && previous === "+1")) return "";
  const [number, extension] = phone.split("x");
  const digits = number.replace(/\D/g, "");
  // "+ (" is what's left after deleting the 1.
  if (!/^\+\s*[1(]/.test(number)) {
    const longest = digits.startsWith("1") ? 11 : 10;
    if (/^(\+|\D*0|\D*$)/.test(number) || digits.length > longest) return phone;
  }
  const local = digits.replace(/^1/, "");
  if (local.length > 10) return undefined;
  let formatted = "+1";
  if (local) formatted += ` (${local.slice(0, 3)}`;
  if (local.length > 3) formatted += `) ${local.slice(3, 6)}`;
  if (local.length > 6) formatted += `-${local.slice(6)}`;
  if (extension || (extension === "" && local.length === 10)) {
    formatted += ` x${extension}`;
  }
  return formatted;
}

/** Whether a number, as formatPhone writes it, is all there. */
export function isPhone(value: string): boolean {
  const phone = value.trim();
  const digits = phone.split("x")[0].replace(/\D/g, "").length;
  // Some countries' numbers are shorter than the US's.
  const shortest = phone.startsWith("+1") ? 11 : phone.startsWith("+") ? 7 : 10;
  return formatPhone(phone) === phone && digits >= shortest;
}

export function isTeamNumber(value: string): boolean {
  return /^\d{1,5}$/.test(value.trim());
}

/** The trimmed fields, or undefined if any is missing, too long, or invalid. */
export function parseInterest(data: unknown): Interest | undefined {
  if (typeof data !== "object" || data === null) return undefined;
  const input = data as Record<string, unknown>;
  const result = {} as Interest;
  for (const field of Object.keys(LIMITS) as InterestField[]) {
    const value = input[field] ?? "";
    if (typeof value !== "string") return undefined;
    // Browsers send a line break as two characters but count it as one.
    result[field] = value.replaceAll("\r\n", "\n").trim();
    if (result[field].length > LIMITS[field]) return undefined;
  }
  // The form does this too, once the page's script runs.
  const phone = formatPhone(result.phone);
  if (phone === undefined) return undefined;
  result.phone = phone.trim();
  if (REQUIRED.some((field) => !result[field])) return undefined;
  if (!result.email && !result.phone) return undefined;
  if (result.email && !isEmail(result.email)) return undefined;
  if (result.phone && !isPhone(result.phone)) return undefined;
  if (!isTeamNumber(result.team)) return undefined;
  return result;
}
