// The interest form's fields and limits. The form (InterestForm.tsx) and the
// Worker that receives it (worker/interest.ts) both check against these.

export const INTEREST_PATH = "/api/interest";

export const LIMITS = {
  name: 100,
  email: 254,
  team: 5,
  knows: 200,
  message: 2000,
} as const;

export type InterestField = keyof typeof LIMITS;
export type Interest = Record<InterestField, string>;

const REQUIRED: readonly InterestField[] = ["name", "email", "message"];

// Loose on purpose: a reply is the real test of an address.
const EMAIL = /^[^\s@<>|&]+@[^\s@<>|&]+\.[^\s@<>|&]+$/;

export function isEmail(value: string): boolean {
  return EMAIL.test(value.trim());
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
  if (!isEmail(result.email)) return undefined;
  if (result.team && !isTeamNumber(result.team)) return undefined;
  return result;
}
