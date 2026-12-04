// Expectations come from SPEC.md §4 and §11.
import { describe, expect, it } from "vitest";
import {
  type BookedParty,
  bookedCovers,
  canBook,
  remainingSeats,
} from "./booking-rule";
import type { Status } from "./reservations/status";

const party = (
  partySize: number,
  status: Status = "confirmed",
): BookedParty => ({ partySize, status });

// A Record, so that a new status cannot be added without deciding here.
const takesSeats: Record<Status, boolean> = {
  confirmed: true,
  arrived: true,
  no_show: true,
  cancelled: false,
};
const statuses = Object.keys(takesSeats) as Status[];

const mixed = [
  party(2, "confirmed"),
  party(3, "arrived"),
  party(1, "no_show"),
  party(8, "cancelled"),
];

describe("bookedCovers", () => {
  it("is zero for a slot without reservation", () => {
    expect(bookedCovers([])).toBe(0);
  });

  it("adds up covers, not reservations", () => {
    expect(bookedCovers([party(2), party(5), party(1)])).toBe(8);
  });

  it.each(statuses)("counts a %s reservation unless cancelled", (status) => {
    expect(bookedCovers([party(4, status)])).toBe(takesSeats[status] ? 4 : 0);
  });

  it("leaves out only the cancelled reservations of a mixed slot", () => {
    expect(bookedCovers(mixed)).toBe(6);
  });
});

describe("remainingSeats", () => {
  it("is the whole capacity for a slot without reservation", () => {
    expect(remainingSeats(10, [])).toBe(10);
  });

  it("is the capacity minus the covers that are not cancelled", () => {
    expect(remainingSeats(10, mixed)).toBe(4);
  });

  it.each(statuses)("after a %s party of 4 in a slot of 10", (status) => {
    expect(remainingSeats(10, [party(4, status)])).toBe(
      takesSeats[status] ? 6 : 10,
    );
  });

  it("is zero for a full slot", () => {
    expect(remainingSeats(10, [party(6), party(4)])).toBe(0);
  });

  it("is zero for a closed slot", () => {
    expect(remainingSeats(0, [])).toBe(0);
  });

  it("is zero, not negative, when capacity was lowered below the booked covers", () => {
    expect(remainingSeats(4, [party(6), party(2)])).toBe(0);
  });

  it("does not cancel or change reservations when capacity is lowered", () => {
    const reservations = Object.freeze([
      Object.freeze(party(6)),
      Object.freeze(party(2, "arrived")),
    ]);

    remainingSeats(4, reservations);
    canBook(1, 4, reservations);

    expect(reservations).toEqual([party(6), party(2, "arrived")]);
  });
});

describe("canBook", () => {
  it("accepts a party in an empty slot", () => {
    expect(canBook(2, 10, [])).toBe(true);
  });

  it("accepts exactly the capacity", () => {
    expect(canBook(10, 10, [])).toBe(true);
  });

  it("refuses one cover over the capacity", () => {
    expect(canBook(11, 10, [])).toBe(false);
  });

  it("accepts a party that takes exactly the last seats", () => {
    expect(canBook(3, 10, [party(7)])).toBe(true);
  });

  it("refuses one cover more than the last seats", () => {
    expect(canBook(4, 10, [party(7)])).toBe(false);
  });

  it("refuses an 11th cover when 10 are booked", () => {
    expect(canBook(1, 10, [party(6), party(4)])).toBe(false);
  });

  it.each(statuses)("with a %s party filling the slot", (status) => {
    expect(canBook(1, 10, [party(10, status)])).toBe(!takesSeats[status]);
  });

  it("gives back the seats of cancelled reservations only", () => {
    expect(canBook(4, 10, mixed)).toBe(true);
    expect(canBook(5, 10, mixed)).toBe(false);
  });

  it.each([1, 8])("refuses a party of %i in a closed slot", (partySize) => {
    expect(canBook(partySize, 0, [])).toBe(false);
  });

  // The online limit of 8 is not part of the capacity rule: staff may exceed it.
  it("accepts a party larger than 8 that fits in the remaining seats", () => {
    expect(canBook(12, 20, [party(8)])).toBe(true);
    expect(canBook(13, 20, [party(8)])).toBe(false);
  });

  it("applies the same limit at the maximum capacity of 1000", () => {
    expect(canBook(1000, 1000, [])).toBe(true);
    expect(canBook(1001, 1000, [])).toBe(false);
    expect(canBook(1, 1000, [party(999)])).toBe(true);
    expect(canBook(2, 1000, [party(999)])).toBe(false);
    expect(canBook(1, 1000, [party(1000)])).toBe(false);
  });

  it.each([0, 4, 7, 8])(
    "refuses any new party when capacity was lowered to %i under 8 booked covers",
    (capacity) => {
      expect(canBook(1, capacity, [party(6), party(2)])).toBe(false);
    },
  );

  it("accepts again once cancellations free seats under a lowered capacity", () => {
    const reservations = [party(6, "cancelled"), party(2)];

    expect(canBook(2, 4, reservations)).toBe(true);
    expect(canBook(3, 4, reservations)).toBe(false);
  });
});
