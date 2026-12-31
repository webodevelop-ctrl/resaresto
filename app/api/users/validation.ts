import { parseEmail, toFields } from "@/lib/validation";

const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_LENGTH = 128;

export type CreateUserInput = { email: string; password: string };
export type FieldErrors = Partial<Record<keyof CreateUserInput, string>>;

export type ValidationResult =
  { ok: true; data: CreateUserInput } | { ok: false; errors: FieldErrors };

export function validateCreateUser(body: unknown): ValidationResult {
  const fields = toFields(body);
  const errors: FieldErrors = {};

  const email = parseEmail(fields.email);
  if (!email) {
    errors.email = "Saisissez une adresse e-mail valide.";
  }

  const { password } = fields;
  if (
    typeof password !== "string" ||
    password.length < PASSWORD_MIN_LENGTH ||
    password.length > PASSWORD_MAX_LENGTH
  ) {
    errors.password = `Le mot de passe doit contenir de ${PASSWORD_MIN_LENGTH} à ${PASSWORD_MAX_LENGTH} caractères.`;
    return { ok: false, errors };
  }

  return email
    ? { ok: true, data: { email, password } }
    : { ok: false, errors };
}
