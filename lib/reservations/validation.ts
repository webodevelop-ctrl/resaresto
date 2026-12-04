import { normalizeEmail } from "@/lib/users/validation";
import { bookingDateError, isDate } from "./dates";

export type Source = "online" | "phone";

export type NewReservation = {
  date: string;
  time: string;
  partySize: number;
  name: string;
  email: string | null;
  phone: string;
  note: string | null;
  source: Source;
};

export type ValidationResult =
  | { ok: true; value: NewReservation }
  /** `field` is the body property at fault. */
  | { ok: false; error: string; field?: keyof NewReservation };

export const ONLINE_PARTY_MAX = 8;
/** Confirmed reservations to come that one e-mail address may hold online. */
export const ONLINE_UPCOMING_MAX = 3;
export const STAFF_PARTY_MAX = 1000;
export const NAME_MAX = 100;
export const NOTE_MAX = 500;
const PHONE_MAX = 30;
const PHONE_PATTERN = /^\+?[\d ().-]{6,30}$/;

const invalid = (
  error: string,
  field?: keyof NewReservation,
): ValidationResult => ({ ok: false, error, field });

const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

/** `source` comes from the session, never from the body. */
export function validateReservation(
  body: unknown,
  source: Source,
  today: string,
): ValidationResult {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return invalid("Requête invalide.");
  }
  const input = body as Record<string, unknown>;

  const { date, time, partySize } = input;
  if (!isDate(date)) return invalid("Date invalide.", "date");
  const dateError = bookingDateError(date, today);
  if (dateError) return invalid(dateError, "date");

  if (typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return invalid("Créneau invalide.", "time");
  }

  if (!Number.isInteger(partySize) || (partySize as number) < 1) {
    return invalid("Nombre de personnes invalide.", "partySize");
  }
  const max = source === "online" ? ONLINE_PARTY_MAX : STAFF_PARTY_MAX;
  if ((partySize as number) > max) {
    return invalid(
      source === "online"
        ? `Au-delà de ${ONLINE_PARTY_MAX} personnes, appelez le 01 99 00 12 34.`
        : "Nombre de personnes invalide.",
      "partySize",
    );
  }

  const name = text(input.name);
  if (!name || name.length > NAME_MAX || /\p{Cc}/u.test(name)) {
    return invalid(
      `Saisissez un nom (${NAME_MAX} caractères au plus).`,
      "name",
    );
  }

  const phone = text(input.phone);
  if (phone.length > PHONE_MAX || !PHONE_PATTERN.test(phone)) {
    return invalid("Numéro de téléphone invalide.", "phone");
  }

  // Required online, optional when the staff types the reservation in.
  const optionalEmail = source === "phone" && !text(input.email);
  const email = optionalEmail ? null : normalizeEmail(input.email);
  if (!optionalEmail && !email)
    return invalid("Adresse e-mail invalide.", "email");

  if (input.note != null && typeof input.note !== "string") {
    return invalid("Note invalide.", "note");
  }
  const note = text(input.note);
  // PostgreSQL text cannot hold a null character.
  if (note.length > NOTE_MAX || note.includes("\0")) {
    return invalid(`La note fait ${NOTE_MAX} caractères au plus.`, "note");
  }

  return {
    ok: true,
    value: {
      date,
      time,
      partySize: partySize as number,
      name,
      email,
      phone,
      note: note || null,
      source,
    },
  };
}
