import { describe, expect, it } from "vitest";
import type { Reservation } from "@/lib/reservations/repository";
import { bookedCovers, formatDay, placesLeft, slotsOfDate } from "./day";

const reservation = (changes: Partial<Reservation>): Reservation => ({
  id: 1,
  date: "2026-12-04",
  time: "20:00",
  partySize: 2,
  name: "Camille Martin",
  email: null,
  phone: "01 99 00 56 78",
  note: null,
  source: "phone",
  status: "confirmed",
  ...changes,
});

const slot = { id: 1, weekday: 5, time: "20:00", capacity: 10 };

describe("day", () => {
  it("counts every status but cancelled", () => {
    const list = (
      ["confirmed", "arrived", "no_show", "cancelled"] as const
    ).map((status) => reservation({ status }));
    expect(bookedCovers(list)).toBe(6);
  });

  it("counts places left for the slot's time only, never below zero", () => {
    expect(
      placesLeft(slot, [
        reservation({ partySize: 4 }),
        reservation({ time: "12:00", partySize: 8 }),
      ]),
    ).toBe(6);
    expect(placesLeft(slot, [reservation({ partySize: 12 })])).toBe(0);
  });

  it("keeps the slots of the date's weekday", () => {
    const saturday = { ...slot, id: 2, weekday: 6 };
    expect(slotsOfDate([slot, saturday], "2026-12-04")).toEqual([slot]);
    expect(slotsOfDate([slot, saturday], "2026-12-06")).toEqual([]);
  });

  it("names a day in French without shifting it", () => {
    expect(formatDay("2026-12-04")).toBe("Vendredi 4 décembre");
  });
});
