import { afterEach, expect, it, vi } from "vitest";
import { addDays, currentTime, isDay, isOpenDay, today } from "./dates";

afterEach(() => {
  vi.useRealTimers();
});

it.each([
  ["2026-01-14T22:59:00Z", "2026-01-14"],
  ["2026-01-14T23:00:00Z", "2026-01-15"],
  ["2026-07-14T21:59:00Z", "2026-07-14"],
  ["2026-07-14T22:00:00Z", "2026-07-15"],
])("at %s, today in Paris is %s", (instant, day) => {
  vi.useFakeTimers({ now: new Date(instant) });

  expect(today()).toBe(day);
});

it.each([
  ["2026-01-14T22:59:00Z", "23:59"],
  ["2026-07-14T22:05:00Z", "00:05"],
])("at %s, the time in Paris is %s", (instant, time) => {
  vi.useFakeTimers({ now: new Date(instant) });

  expect(currentTime()).toBe(time);
});

it("recognizes the days that exist", () => {
  expect(isDay("2028-02-29")).toBe(true);
  for (const value of ["2026-02-29", "2026-13-01", "2026-1-1", "", 3, null]) {
    expect(isDay(value)).toBe(false);
  }
});

it("adds days across months and clock changes", () => {
  expect(addDays("2026-03-28", 2)).toBe("2026-03-30");
  expect(addDays("2026-12-31", 60)).toBe("2027-03-01");
  expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
});

it("opens from Tuesday to Saturday", () => {
  // From Sunday January 4th to Saturday January 10th.
  const week = [0, 1, 2, 3, 4, 5, 6].map((n) => addDays("2026-01-04", n));

  expect(week.map(isOpenDay)).toEqual([
    false,
    false,
    true,
    true,
    true,
    true,
    true,
  ]);
});
