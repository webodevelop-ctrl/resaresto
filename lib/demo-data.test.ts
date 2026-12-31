import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { validateReservation } from "@/app/api/reservations/validation";
import { buildDemoReservations, nextTwoOpenDays } from "./demo-data";

const thursday = "2026-01-15";

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(`${thursday}T12:00:00Z`) });
});
afterEach(() => {
  vi.useRealTimers();
});

it.each([
  ["a Thursday", thursday, ["2026-01-15", "2026-01-16"]],
  ["a Saturday", "2026-01-17", ["2026-01-17", "2026-01-20"]],
  ["a Sunday", "2026-01-18", ["2026-01-20", "2026-01-21"]],
  ["a Monday", "2026-01-19", ["2026-01-20", "2026-01-21"]],
])("finds the two open days from %s", (_label, from, days) => {
  expect(nextTwoOpenDays(from)).toEqual(days);
});

it("builds ten reservations over both days", () => {
  const reservations = buildDemoReservations(thursday);

  expect(reservations).toHaveLength(10);
  expect(new Set(reservations.map(({ date }) => date))).toEqual(
    new Set(nextTwoOpenDays(thursday)),
  );
});

it("takes 6 seats at 20:00 on the first day and at most 10 per slot", () => {
  const seats = new Map<string, number>();
  for (const { date, time, partySize, status } of buildDemoReservations(
    thursday,
  )) {
    if (status === "cancelled") continue;
    const key = `${date} ${time}`;
    seats.set(key, (seats.get(key) ?? 0) + partySize);
  }

  expect(seats.get(`${thursday} 20:00`)).toBe(6);
  expect(Math.max(...seats.values())).toBeLessThanOrEqual(10);
});

it("only builds reservations the API would accept", () => {
  for (const reservation of buildDemoReservations(thursday)) {
    expect(validateReservation(reservation, { isTeam: true }).ok).toBe(true);
  }
});
