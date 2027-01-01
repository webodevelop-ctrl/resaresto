import { parseText } from "@/lib/validation";

export const SEARCH_MIN_LENGTH = 2;
const SEARCH_MAX_LENGTH = 80;

/** Returns the trimmed name to search, or null when it is too short or too long. */
export function parseSearchName(value: unknown): string | null {
  const name = parseText(value, SEARCH_MAX_LENGTH);
  return name !== null && name.length >= SEARCH_MIN_LENGTH ? name : null;
}
