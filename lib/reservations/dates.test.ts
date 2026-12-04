import { describe, expect, it } from "vitest";
import {
  addDays,
  bookingDateError,
  firstBookable,
  isDate,
  todayInParis,
} from "./dates";

describe("todayInParis", () => {
  it.each([
    ["2026-12-04T22:59:00Z", "2026-12-04"],
    ["2026-12-04T23:00:00Z", "2026-12-05"],
    ["2026-07-14T22:00:00Z", "2026-07-15"],
  ])("at %s is %s", (instant, day) => {
    expect(todayInParis(new Date(instant))).toBe(day);
  });
});

describe("isDate", () => {
  it("accepts a leap day", () => {
    expect(isDate("2028-02-29")).toBe(true);
  });

  it.each([
    "2026-02-29",
    "2026-13-01",
    "0000-01-01",
    "2026-12-4",
    "",
    null,
    20261204,
  ])("rejects %j", (value) => {
    expect(isDate(value)).toBe(false);
  });
});

describe("bookingDateError", () => {
  const today = "2026-12-04"; // Friday

  it("accepts today and day 60", () => {
    expect(addDays(today, 60)).toBe("2027-02-02"); // Tuesday
    expect(bookingDateError(today, today)).toBeNull();
    expect(bookingDateError("2027-02-02", today)).toBeNull();
  });

  it.each([
    ["a past day", "2026-12-03"],
    ["day 61", "2027-02-03"],
    ["a Sunday", "2026-12-06"],
    ["a Monday", "2026-12-07"],
  ])("refuses %s", (_label, date) => {
    expect(bookingDateError(date, today)).toEqual(expect.any(String));
  });
});

describe("firstBookable", () => {
  const today = "2026-12-04"; // Friday

  it.each([
    ["keeps an open day", "2026-12-05", "2026-12-05"],
    ["skips Sunday and Monday", "2026-12-06", "2026-12-08"],
    ["replaces a past day with today", "2026-12-01", today],
    ["replaces a day too far ahead with today", "2027-03-02", today],
  ])("%s", (_label, date, expected) => {
    expect(firstBookable(date, today)).toBe(expected);
  });
});
