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

// Any country's format, and an extension, as long as it has enough digits.
export function isPhone(value: string): boolean {
  return value.replace(/\D/g, "").length >= 7;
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
