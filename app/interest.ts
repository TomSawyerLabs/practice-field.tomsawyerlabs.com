// The interest form's fields and limits. The form (InterestForm.tsx) and the
// Worker that receives it (worker/interest.ts) both check against these.

export const INTEREST_PATH = "/api/interest";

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
const REQUIRED: readonly InterestField[] = ["name", "message"];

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
export function cleanPhone(value: string): string {
  const keep = (part: string) =>
    part.replace(/[\u2010-\u2015\u2212]/g, "-").replace(/[^\d\s()+./-]/g, "");
  // Not the "x" inside a word, such as "text".
  const extended = /^((?:\D*\d){7}(?:.*?[^a-z])??)(?:ext|x)(.*)$/is.exec(value);
  if (!extended) return keep(value).trimStart();
  const [, number, extension] = extended;
  return `${keep(number).trimStart()}x${extension.replace(/\D/g, "")}`;
}

// Any country's format, and an extension. Ten digits catches a missing area code;
// with a country code, some countries' numbers are shorter.
export function isPhone(value: string): boolean {
  const phone = value.trim();
  const digits = phone.split("x")[0].replace(/\D/g, "").length;
  return cleanPhone(phone) === phone && digits >= (phone[0] === "+" ? 7 : 10);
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
  if (REQUIRED.some((field) => !result[field])) return undefined;
  if (!result.email && !result.phone) return undefined;
  if (result.email && !isEmail(result.email)) return undefined;
  if (result.phone && !isPhone(result.phone)) return undefined;
  if (result.team && !isTeamNumber(result.team)) return undefined;
  return result;
}
