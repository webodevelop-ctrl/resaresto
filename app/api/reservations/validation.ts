import { BOOKING_WINDOW_DAYS, PUBLIC_PARTY_MAX } from "@/lib/booking";
import { addDays, isDay, isOpenDay, today } from "@/lib/dates";
import type { Lang } from "@/lib/i18n";
import {
  RESERVATION_STATUSES,
  type NewReservation,
  type ReservationStatus,
} from "@/lib/reservations";
import { API_TEXTS } from "@/lib/texts/api";
import { parseEmail, parseText, toFields } from "@/lib/validation";

const TEAM_PARTY_MAX = 999;
const NAME_MAX_LENGTH = 60;
const NOTE_MAX_LENGTH = 500;

export type FieldErrors = Partial<Record<keyof NewReservation, string>>;

export type ValidationResult =
  { ok: true; data: NewReservation } | { ok: false; errors: FieldErrors };

/** Returns null for a day that can be booked. */
export function getDateError(date: unknown, lang: Lang = "fr"): string | null {
  const texts = API_TEXTS[lang];
  if (!isDay(date)) return texts.dateInvalid;
  const firstDay = today();
  if (date < firstDay) return texts.datePast;
  if (date > addDays(firstDay, BOOKING_WINDOW_DAYS)) {
    return texts.dateTooFar;
  }
  if (!isOpenDay(date)) {
    return texts.dateClosed;
  }
  return null;
}

function getPartySizeError(
  partySize: unknown,
  isTeam: boolean,
  lang: Lang,
): string | null {
  if (
    typeof partySize !== "number" ||
    !Number.isInteger(partySize) ||
    partySize < 1
  ) {
    return API_TEXTS[lang].partySizeInvalid;
  }
  if (!isTeam && partySize > PUBLIC_PARTY_MAX) {
    return API_TEXTS[lang].partySizeTooLarge;
  }
  // Only the team gets here: its messages stay in French.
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

function getNameError(name: string | null, lang: Lang): string | null {
  if (!name) {
    return API_TEXTS[lang].nameInvalid(NAME_MAX_LENGTH);
  }
  if (LINE_BREAK_OR_CONTROL.test(name) || WEB_ADDRESS.test(name)) {
    return API_TEXTS[lang].nameNotPlain;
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
  { isTeam, lang = "fr" }: { isTeam: boolean; lang?: Lang },
): ValidationResult {
  const texts = API_TEXTS[lang];
  const fields = toFields(body);
  const errors: FieldErrors = {};

  const dateError = getDateError(fields.date, lang);
  if (dateError) errors.date = dateError;

  // Whether the slot exists is checked when inserting.
  const time = parseText(fields.time, 5);
  if (!time) errors.time = texts.timeMissing;

  const partySizeError = getPartySizeError(fields.partySize, isTeam, lang);
  if (partySizeError) errors.partySize = partySizeError;

  const name = parseText(fields.name, NAME_MAX_LENGTH);
  const nameError = getNameError(name, lang);
  if (nameError) errors.name = nameError;

  const email = parseEmail(fields.email);
  if (!email && !(isTeam && isBlank(fields.email))) {
    errors.email = texts.emailInvalid;
  }

  const phone = parsePhone(fields.phone);
  if (!phone) errors.phone = texts.phoneInvalid;

  const note = parseText(fields.note, NOTE_MAX_LENGTH);
  if (!note && !isBlank(fields.note)) {
    errors.note = texts.noteTooLong(NOTE_MAX_LENGTH);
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
