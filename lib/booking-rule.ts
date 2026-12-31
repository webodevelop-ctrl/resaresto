import type { Reservation } from "./reservations";
import { countBooked, getRemaining } from "./service";

/**
 * The capacity rule: a party fits in a slot when it is no larger than the seats
 * left. Takes the reservations of one slot on one day, whatever their status: a
 * cancelled one gives its seats back, an absence does not.
 */
export function getSeatsLeft(
  capacity: number,
  reservations: readonly Pick<Reservation, "partySize" | "status">[],
): number {
  return getRemaining(capacity, countBooked(reservations));
}
