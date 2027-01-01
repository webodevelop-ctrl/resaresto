import { describe, expect, it } from "vitest";
import { getSeatsLeft } from "./booking-rule";
import type { ReservationStatus } from "./reservations";

function party(partySize: number, status: ReservationStatus = "booked") {
  return { partySize, status };
}

describe("getSeatsLeft", () => {
  it("offers the whole capacity of an empty slot", () => {
    expect(getSeatsLeft(10, [])).toBe(10);
  });

  it("subtracts the covers, not the number of reservations", () => {
    expect(getSeatsLeft(10, [party(5), party(3)])).toBe(2);
  });

  it.each([
    { covers: 9, left: 1 },
    { covers: 10, left: 0 },
  ])("leaves $left of 10 seats with $covers covers", ({ covers, left }) => {
    expect(getSeatsLeft(10, [party(covers)])).toBe(left);
  });

  it.each<{ status: ReservationStatus; left: number }>([
    { status: "booked", left: 6 },
    { status: "arrived", left: 6 },
    { status: "no_show", left: 6 },
    { status: "cancelled", left: 10 },
  ])(
    "leaves $left of 10 seats after a party of 4 marked $status",
    ({ status, left }) => {
      expect(getSeatsLeft(10, [party(4, status)])).toBe(left);
    },
  );

  it("gives back only the seats of the cancelled reservations", () => {
    const reservations = [
      party(6),
      party(4, "cancelled"),
      party(2, "arrived"),
      party(8, "cancelled"),
    ];
    expect(getSeatsLeft(10, reservations)).toBe(2);
  });

  it("follows the capacity set for the slot", () => {
    // A phone booking may seat more than 8 people.
    expect(getSeatsLeft(20, [party(12)])).toBe(8);
  });

  it("does not depend on the order of the reservations", () => {
    const reservations = [party(3), party(2, "cancelled"), party(4, "no_show")];

    expect(getSeatsLeft(10, reservations)).toBe(3);
    expect(getSeatsLeft(10, [...reservations].reverse())).toBe(3);
  });

  it("has no seats in a slot set to 0", () => {
    expect(getSeatsLeft(0, [])).toBe(0);
  });

  it.each([4, 0])(
    "never goes negative when the capacity is lowered to %i",
    (capacity) => {
      expect(getSeatsLeft(capacity, [party(6)])).toBe(0);
    },
  );
});
