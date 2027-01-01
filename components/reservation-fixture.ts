import type { SlotReservation } from "./ReservationRow";

/** A reservation for the tests of the card and of its rows. */
export function reservation(overrides: Partial<SlotReservation> = {}) {
  return {
    id: 1,
    name: "Camille Exemple",
    partySize: 4,
    phone: "01 99 00 00 01",
    note: null,
    status: "booked",
    createdAt: new Date("2026-01-12T22:30:00Z"),
    ...overrides,
  } satisfies SlotReservation;
}
