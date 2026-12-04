export type NewUserInput = { email: string; password: string };

export type ValidationResult =
  { ok: true; value: NewUserInput } | { ok: false; error: string };

export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;
const EMAIL_MAX_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@\p{Cc}]+@[^\s@\p{Cc}]+\.[^\s@\p{Cc}]+$/u;

/** Returns the email as stored, or null if it is not a valid address. */
export function normalizeEmail(email: unknown): string | null {
  if (typeof email !== "string") return null;
  const normalized = email.trim().toLowerCase();
  return normalized.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(normalized)
    ? normalized
    : null;
}

export function validateNewUser(body: unknown): ValidationResult {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Requête invalide." };
  }
  const { email, password } = body as Record<string, unknown>;

  const normalized = normalizeEmail(email);
  if (!normalized) {
    return { ok: false, error: "Adresse e-mail invalide." };
  }

  if (
    typeof password !== "string" ||
    password.length < PASSWORD_MIN_LENGTH ||
    password.length > PASSWORD_MAX_LENGTH
  ) {
    return {
      ok: false,
      error: `Le mot de passe doit contenir de ${PASSWORD_MIN_LENGTH} à ${PASSWORD_MAX_LENGTH} caractères.`,
    };
  }

  return { ok: true, value: { email: normalized, password } };
}
