import { addDays, currentTime, isOpenDay, today } from "./dates.ts";
import type { Lang } from "./i18n";

export const BOOKING_WINDOW_DAYS = 60;
export const PUBLIC_PARTY_MAX = 8;

/** Reservations to come for one email, when booking online. */
export const PUBLIC_UPCOMING_MAX = 3;
export const RESTAURANT_STREET = "12 rue de l'Exemple";
export const RESTAURANT_CITY = "75000 Paris";
export const RESTAURANT_MAP_HREF = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${RESTAURANT_STREET}, ${RESTAURANT_CITY}`,
)}`;
export const RESTAURANT_PHONE = "01 99 00 12 34";
export const RESTAURANT_PHONE_HREF = "tel:+33199001234";

/** The first field of the booking bar: the browser scrolls to it and focuses it. */
export const BOOKING_HREF = "#booking-date";

// The same times as in migrations/002_create_slots.sql.
export const LUNCH_TIMES = ["12:00", "12:30", "13:00", "13:30"];
export const DINNER_TIMES = ["19:30", "20:00", "20:30", "21:00"];

/** The open days on which a customer can book, today included. */
export function listBookableDays(firstDay = today()): string[] {
  return Array.from({ length: BOOKING_WINDOW_DAYS + 1 }, (_, offset) =>
    addDays(firstDay, offset),
  ).filter(isOpenDay);
}

/**
 * The day to suggest when booking from the page of a given day: itself, or the
 * next open one. Null for a day outside the booking window.
 */
export function suggestBookingDay(day: string): string | null {
  if (day < today()) return null;
  return listBookableDays().find((bookable) => bookable >= day) ?? null;
}

const SUGGESTED_TIME = "20:00";

/**
 * The booking to suggest first: 20:00 on the first bookable day. Today, once
 * 20:00 has passed, the next time, then the next open day. Only a suggestion:
 * earlier times of the day stay bookable.
 */
export function suggestBooking(
  days = listBookableDays(),
  day = today(),
  time = currentTime(),
): { date: string; time: string } {
  if (days[0] !== day) return { date: days[0], time: SUGGESTED_TIME };
  const next = DINNER_TIMES.find(
    (dinner) => dinner >= SUGGESTED_TIME && dinner >= time,
  );
  return next
    ? { date: day, time: next }
    : { date: days[1], time: SUGGESTED_TIME };
}

export type BookingChoice = { date: string; partySize: number; time: string };

/**
 * The choice carried by the URL of /reserver. A missing or invalid value falls
 * back to the suggestion.
 */
export function parseBookingChoice(
  params: Record<string, string | string[] | undefined>,
  days = listBookableDays(),
  suggestion = suggestBooking(days),
): BookingChoice {
  const { date, partySize, time } = params;
  const size = Number(partySize);
  return {
    date: days.find((day) => day === date) ?? suggestion.date,
    partySize:
      Number.isInteger(size) && size >= 1 && size <= PUBLIC_PARTY_MAX
        ? size
        : 2,
    time:
      [...LUNCH_TIMES, ...DINNER_TIMES].find((known) => known === time) ??
      suggestion.time,
  };
}

// A day is a calendar date: UTC keeps it from shifting.
const DAY_OPTIONS: Intl.DateTimeFormatOptions = {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "long",
};
const dayLabels: Record<Lang, Intl.DateTimeFormat> = {
  fr: new Intl.DateTimeFormat("fr-FR", DAY_OPTIONS),
  en: new Intl.DateTimeFormat("en-GB", DAY_OPTIONS),
};

/** "2026-01-15" becomes "jeu. 15 janvier", or "Thu 15 January". */
export function formatDay(day: string, lang: Lang = "fr"): string {
  return dayLabels[lang].format(new Date(`${day}T00:00:00Z`));
}

const LONG_DAY_OPTIONS: Intl.DateTimeFormatOptions = {
  ...DAY_OPTIONS,
  weekday: "long",
};
const longDayLabels: Record<Lang, Intl.DateTimeFormat> = {
  fr: new Intl.DateTimeFormat("fr-FR", LONG_DAY_OPTIONS),
  en: new Intl.DateTimeFormat("en-GB", LONG_DAY_OPTIONS),
};

/** "2026-01-15" becomes "jeudi 15 janvier", or "Thursday 15 January". */
export function formatLongDay(day: string, lang: Lang = "fr"): string {
  return longDayLabels[lang].format(new Date(`${day}T00:00:00Z`));
}

/** 1 becomes "1 personne", 2 becomes "2 personnes", or "2 guests". */
export function formatPartySize(partySize: number, lang: Lang = "fr"): string {
  if (lang === "en") return partySize === 1 ? "1 guest" : `${partySize} guests`;
  return partySize === 1 ? "1 personne" : `${partySize} personnes`;
}

/** "20:00" becomes "20h00", or "8:00 pm". */
export function formatTime(time: string, lang: Lang = "fr"): string {
  if (lang === "en") {
    const [hour, minute] = time.split(":");
    return `${Number(hour) % 12 || 12}:${minute} ${Number(hour) < 12 ? "am" : "pm"}`;
  }
  return time.replace(":", "h");
}

// Unlike a booking, a reception is an instant: it is read in Paris time.
const receivedLabel = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** An instant, as a Date or ISO text, becomes "12 janvier à 23h30". */
export function formatReceivedAt(instant: Date | string): string {
  const parts = Object.fromEntries(
    receivedLabel
      .formatToParts(new Date(instant))
      .map(({ type, value }) => [type, value]),
  );
  const day = parts.day === "1" ? "1er" : parts.day;
  return `${day} ${parts.month} à ${parts.hour}h${parts.minute}`;
}
