import {
  BOOKING_WINDOW_DAYS,
  PUBLIC_PARTY_MAX,
  RESTAURANT_PHONE,
} from "@/lib/booking";
import { addDays, isDay, isOpenDay, today } from "@/lib/dates";
import {
  RESERVATION_STATUSES,
  type NewReservation,
  type ReservationStatus,
} from "@/lib/reservations";
import { parseEmail, parseText, toFields } from "@/lib/validation";

const TEAM_PARTY_MAX = 999;
const NAME_MAX_LENGTH = 60;
const NOTE_MAX_LENGTH = 500;

export type FieldErrors = Partial<Record<keyof NewReservation, string>>;

export type ValidationResult =
  { ok: true; data: NewReservation } | { ok: false; errors: FieldErrors };

/** Returns null for a day that can be booked. */
export function getDateError(date: unknown): string | null {
  if (!isDay(date)) return "Choisissez une date valide.";
  const firstDay = today();
  if (date < firstDay) return "Cette date est passée.";
  if (date > addDays(firstDay, BOOKING_WINDOW_DAYS)) {
    return `Les réservations ouvrent ${BOOKING_WINDOW_DAYS} jours à l'avance.`;
  }
  if (!isOpenDay(date)) {
    return "Le restaurant est fermé le dimanche et le lundi.";
  }
  return null;
}

function getPartySizeError(partySize: unknown, isTeam: boolean): string | null {
  if (
    typeof partySize !== "number" ||
    !Number.isInteger(partySize) ||
    partySize < 1
  ) {
    return "Indiquez le nombre de personnes.";
  }
  if (!isTeam && partySize > PUBLIC_PARTY_MAX) {
    return `Au-delà de ${PUBLIC_PARTY_MAX} personnes, appelez-nous au ${RESTAURANT_PHONE}.`;
  }
  if (partySize > TEAM_PARTY_MAX) {
    return `Le maximum est de ${TEAM_PARTY_MAX} personnes.`;
  }
  return null;
}

/** Accepts French and international numbers, with the usual separators. */
function parsePhone(value: unknown): string | null {
  const phone = parseText(value, 30);
  if (!phone || !/^\+?[\d ().-]+$/.test(phone)) return null;
  const digits = phone.replace(/\D/g, "").length;
  return digits >= 8 && digits <= 15 ? phone : null;
}

// The name is quoted in an email that anyone can send to anyone: it must not
// carry a message. Mail clients also turn a bare "example.com" into a link.
const LINE_BREAK_OR_CONTROL = /[\p{Cc}\u2028\u2029]/u;
const WEB_ADDRESS =
  /:\/\/|[\p{L}\p{N}-]{2,}\.\p{L}{2,}|[\p{L}\p{N}]\.\p{L}{2,}\//u;

function getNameError(name: string | null): string | null {
  if (!name) {
    return `Saisissez un nom de ${NAME_MAX_LENGTH} caractères au plus.`;
  }
  if (LINE_BREAK_OR_CONTROL.test(name) || WEB_ADDRESS.test(name)) {
    return "Saisissez un nom sur une ligne, sans adresse web.";
  }
  return null;
}

function isBlank(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.trim() === "")
  );
}

/** The team may exceed 8 people and leave the email out. */
export function validateReservation(
  body: unknown,
  { isTeam }: { isTeam: boolean },
): ValidationResult {
  const fields = toFields(body);
  const errors: FieldErrors = {};

  const dateError = getDateError(fields.date);
  if (dateError) errors.date = dateError;

  // Whether the slot exists is checked when inserting.
  const time = parseText(fields.time, 5);
  if (!time) errors.time = "Choisissez un créneau.";

  const partySizeError = getPartySizeError(fields.partySize, isTeam);
  if (partySizeError) errors.partySize = partySizeError;

  const name = parseText(fields.name, NAME_MAX_LENGTH);
  const nameError = getNameError(name);
  if (nameError) errors.name = nameError;

  const email = parseEmail(fields.email);
  if (!email && !(isTeam && isBlank(fields.email))) {
    errors.email = "Saisissez une adresse e-mail valide.";
  }

  const phone = parsePhone(fields.phone);
  if (!phone) errors.phone = "Saisissez un numéro de téléphone valide.";

  const note = parseText(fields.note, NOTE_MAX_LENGTH);
  if (!note && !isBlank(fields.note)) {
    errors.note = `La note est limitée à ${NOTE_MAX_LENGTH} caractères.`;
  }

  if (Object.keys(errors).length > 0 || !time || !name || !phone) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    data: {
      date: fields.date as string,
      time,
      partySize: fields.partySize as number,
      name,
      email,
      phone,
      note,
    },
  };
}

/** Returns null unless the URL parameter is a positive integer. */
export function parseReservationId(value: string): number | null {
  return /^[1-9]\d{0,8}$/.test(value) ? Number(value) : null;
}

export function parseStatus(body: unknown): ReservationStatus | null {
  const { status } = toFields(body);
  return RESERVATION_STATUSES.find((known) => known === status) ?? null;
}
