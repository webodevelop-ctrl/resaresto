// The capacity rule (SPEC.md §4), without any database access.
import type { Status } from "@/lib/reservations/status";

export type BookedParty = { partySize: number; status: Status };

/** Covers of every reservation that is not cancelled. */
export const bookedCovers = (reservations: readonly BookedParty[]) =>
  reservations
    .filter((reservation) => reservation.status !== "cancelled")
    .reduce((total, reservation) => total + reservation.partySize, 0);

/** Never negative: a lowered capacity keeps existing reservations. */
export const remainingSeats = (
  capacity: number,
  reservations: readonly BookedParty[],
) => Math.max(capacity - bookedCovers(reservations), 0);

/** `reservations` are those of one slot on one date. */
export const canBook = (
  partySize: number,
  capacity: number,
  reservations: readonly BookedParty[],
) => partySize <= remainingSeats(capacity, reservations);
