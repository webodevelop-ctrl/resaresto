const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_MAX_LENGTH = 254;

/** The fields of a JSON body, empty when it is not an object. */
export function toFields(body: unknown): Record<string, unknown> {
  return typeof body === "object" && body !== null
    ? (body as Record<string, unknown>)
    : {};
}

/** Returns the trimmed text, or null when it is empty, too long or invalid. */
export function parseText(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  // PostgreSQL cannot store the NUL character.
  if (!text || text.length > maxLength || text.includes("\0")) return null;
  return text;
}

/** Returns the email in lower case, or null when it is invalid. */
export function parseEmail(value: unknown): string | null {
  const email = parseText(value, EMAIL_MAX_LENGTH)?.toLowerCase();
  return email && EMAIL_PATTERN.test(email) ? email : null;
}
