const EMAIL_MAX_LENGTH = 254;
const PASSWORD_MAX_LENGTH = 128;

export type LoginInput = { email: string; password: string };

/** Returns null when a field is missing, of the wrong type or too long. */
export function parseLogin(body: unknown): LoginInput | null {
  const { email: rawEmail, password } = (
    typeof body === "object" && body !== null ? body : {}
  ) as Record<string, unknown>;
  if (typeof rawEmail !== "string" || typeof password !== "string") return null;

  const email = rawEmail.trim().toLowerCase();
  if (!email || email.length > EMAIL_MAX_LENGTH) return null;
  if (!password || password.length > PASSWORD_MAX_LENGTH) return null;
  return { email, password };
}
