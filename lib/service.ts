import { addDays, isOpenDay } from "./dates";
import type { Reservation } from "./reservations";

export type Service = "lunch" | "dinner";

// Lunch ends at 13:30 and dinner starts at 19:30: any time in between works.
const DINNER_START = "16:00";

const parisTime = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  hour: "2-digit",
  minute: "2-digit",
});

/** Lunch before 16:00, dinner from then on. */
export function getService(time: string): Service {
  return time < DINNER_START ? "lunch" : "dinner";
}

/** The service to show first, given the time in Paris. */
export function getCurrentService(now = new Date()): Service {
  return getService(parisTime.format(now));
}

type Covers = Pick<Reservation, "partySize" | "status">;

/** An absence does not free its seats; only a cancellation does. */
export function countBooked(reservations: readonly Covers[]): number {
  return reservations
    .filter(({ status }) => status !== "cancelled")
    .reduce((total, { partySize }) => total + partySize, 0);
}

/** Never negative: lowering a capacity keeps the existing reservations. */
export function getRemaining(capacity: number, booked: number): number {
  return Math.max(0, capacity - booked);
}

/** The closest open day after (1) or before (-1) the given one. */
export function findOpenDay(day: string, step: 1 | -1): string {
  let found = addDays(day, step);
  while (!isOpenDay(found)) found = addDays(found, step);
  return found;
}
