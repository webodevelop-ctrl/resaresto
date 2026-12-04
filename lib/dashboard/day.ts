import { isoWeekday } from "@/lib/reservations/dates";
import type { Reservation } from "@/lib/reservations/repository";
import type { Slot } from "@/lib/slots/repository";

export const SERVICES = [
  { id: "midi", name: "Midi", includes: (time: string) => time < "17:00" },
  { id: "soir", name: "Soir", includes: (time: string) => time >= "17:00" },
] as const;

export const slotsOfDate = (slots: Slot[], date: string) =>
  slots.filter((slot) => slot.weekday === isoWeekday(date));

export const reservationsAt = (reservations: Reservation[], time: string) =>
  reservations.filter((reservation) => reservation.time === time);

/** Covers of every reservation that is not cancelled (SPEC.md §4). */
export const bookedCovers = (reservations: Reservation[]) =>
  reservations
    .filter((reservation) => reservation.status !== "cancelled")
    .reduce((total, reservation) => total + reservation.partySize, 0);

/** Never negative: a lowered capacity keeps existing reservations. */
export const placesLeft = (slot: Slot, reservations: Reservation[]) =>
  Math.max(
    slot.capacity - bookedCovers(reservationsAt(reservations, slot.time)),
    0,
  );

export const formatTime = (time: string) => time.replace(":", "h");

// UTC on both sides: the day is only named, never converted.
const DAY_NAME = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

/** "2026-12-04" gives "Vendredi 4 décembre". */
export function formatDay(date: string): string {
  const text = DAY_NAME.format(new Date(`${date}T00:00:00Z`));
  return text[0].toUpperCase() + text.slice(1);
}
