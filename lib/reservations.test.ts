import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  cancelReservationByToken,
  insertReservation,
  isCancellable,
  listReservations,
  updateReservationStatus,
} from "./reservations";

const query = vi.hoisted(() => vi.fn());
vi.mock("./db", () => ({
  getPool: () => ({
    query,
    connect: async () => ({ query, release: () => {} }),
  }),
}));

const input = {
  date: "2026-01-15",
  time: "20:00",
  partySize: 4,
  name: "Camille",
  email: null,
  phone: "01 99 00 00 00",
  note: null,
};
const reservation = { ...input, id: 1, status: "booked" };

beforeEach(() => {
  query.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
});

it("inserts with values sent as parameters", async () => {
  query.mockImplementation(async (sql: string) => {
    if (sql.includes("FOR UPDATE")) return { rows: [{ id: 6, capacity: 10 }] };
    return { rows: sql.includes("INSERT") ? [reservation] : [] };
  });

  expect(await insertReservation(input, "hash")).toEqual(reservation);
  expect(query).toHaveBeenCalledWith(expect.stringContaining("INSERT"), [
    input.date,
    6,
    input.partySize,
    input.name,
    input.email,
    "01 99 00 00 00",
    "+33199000000",
    input.note,
    "hash",
  ]);
});

it.each([
  [2, reservation],
  [3, { tooManyUpcoming: true }],
])("with %d upcoming out of 3 for the email: %j", async (count, expected) => {
  // Already the 16th in Paris.
  vi.useFakeTimers({ now: new Date("2026-01-15T23:30:00Z") });
  query.mockImplementation(async (sql: string) => {
    if (sql.includes("count(*)")) return { rows: [{ count }] };
    if (sql.includes("FOR UPDATE")) return { rows: [{ id: 6, capacity: 10 }] };
    return { rows: sql.includes("INSERT") ? [reservation] : [] };
  });
  const email = "camille@example.com";

  expect(await insertReservation({ ...input, email }, "hash", 3)).toEqual(
    expected,
  );
  const calls = query.mock.calls.map(([sql]) => sql as string);
  const lock = calls.findIndex((sql) => sql.includes("advisory_xact_lock"));
  const read = calls.findIndex((sql) => sql.includes("count(*)"));
  expect(lock).toBeGreaterThan(0);
  expect(read).toBeGreaterThan(lock);
  expect(query.mock.calls[read][1]).toEqual([email, "2026-01-16"]);
  expect(calls.some((sql) => sql.includes("INSERT"))).toBe(count < 3);
});

it("returns null when the slot does not exist", async () => {
  query.mockResolvedValue({ rows: [] });

  expect(await insertReservation(input)).toBeNull();
});

it("lists the reservations of a day", async () => {
  query.mockResolvedValue({ rows: [reservation] });

  expect(await listReservations(input.date)).toEqual([reservation]);
  expect(query).toHaveBeenCalledWith(expect.any(String), [input.date]);
});

it.each([
  ["arrived", ["booked", "arrived", "no_show"], "2026-01-16"],
  ["no_show", ["booked", "arrived", "no_show"], "2026-01-16"],
  ["booked", ["booked", "arrived", "no_show"], null],
  ["cancelled", ["booked", "cancelled"], null],
] as const)("moves to %s only from %j, up to %s", async (status, from, day) => {
  // Already the 16th in Paris.
  vi.useFakeTimers({ now: new Date("2026-01-15T23:30:00Z") });
  query.mockResolvedValue({
    rows: [{ ...reservation, status, changed: true }],
  });

  expect(await updateReservationStatus(1, status)).toEqual({
    reservation: { ...reservation, status },
    changed: true,
  });
  expect(query).toHaveBeenCalledExactlyOnceWith(expect.any(String), [
    1,
    status,
    from,
    day,
  ]);
});

it("tells a forbidden change from an unknown reservation", async () => {
  query.mockResolvedValueOnce({ rows: [] });
  query.mockResolvedValueOnce({ rows: [{}] });
  expect(await updateReservationStatus(1, "booked")).toBe("conflict");

  query.mockResolvedValue({ rows: [] });
  expect(await updateReservationStatus(1, "booked")).toBe("not_found");
});

it.each([
  ["arrived", "booked", "too_early"],
  ["no_show", "booked", "too_early"],
  ["arrived", "cancelled", "conflict"],
] as const)("refuses %s before the day when %s: %s", async (to, from, why) => {
  vi.useFakeTimers({ now: new Date("2026-01-14T10:00:00Z") });
  query.mockResolvedValueOnce({ rows: [] });
  query.mockResolvedValueOnce({ rows: [{ status: from, date: input.date }] });

  expect(await updateReservationStatus(1, to)).toBe(why);
});

it("lets a customer cancel until the day itself, included", () => {
  const booked = { status: "booked", date: "2026-01-15" } as const;
  expect(isCancellable(booked, "2026-01-15")).toBe(true);
  expect(isCancellable(booked, "2026-01-16")).toBe(false);
  expect(isCancellable({ ...booked, status: "arrived" }, "2026-01-15")).toBe(
    false,
  );
});

it("cancels by link, with the current day as the limit", async () => {
  // Already the 16th in Paris.
  vi.useFakeTimers({ now: new Date("2026-01-15T23:30:00Z") });
  query.mockResolvedValue({ rows: [reservation] });

  expect(await cancelReservationByToken("hash")).toEqual({
    reservation,
    changed: true,
  });
  expect(query).toHaveBeenCalledExactlyOnceWith(expect.any(String), [
    "hash",
    "2026-01-16",
  ]);
});

it.each([
  [[], "not_found"],
  [[{ ...reservation, status: "arrived" }], "conflict"],
  [
    [{ ...reservation, status: "cancelled" }],
    { reservation: { ...reservation, status: "cancelled" }, changed: false },
  ],
])("explains why a link cancels nothing: %j", async (found, expected) => {
  query.mockResolvedValueOnce({ rows: [] });
  query.mockResolvedValueOnce({ rows: found });

  expect(await cancelReservationByToken("hash")).toEqual(expected);
});
