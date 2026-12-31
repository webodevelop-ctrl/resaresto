import { beforeEach, expect, it, vi } from "vitest";
import {
  insertReservation,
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

it("inserts with values sent as parameters", async () => {
  query.mockImplementation(async (sql: string) => {
    if (sql.includes("FOR UPDATE")) return { rows: [{ id: 6, capacity: 10 }] };
    return { rows: sql.includes("INSERT") ? [reservation] : [] };
  });

  expect(await insertReservation(input)).toEqual(reservation);
  expect(query).toHaveBeenCalledWith(
    expect.stringContaining("INSERT"),
    Object.values({ ...input, time: 6 }),
  );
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
  ["arrived", ["booked", "arrived", "no_show"]],
  ["cancelled", ["booked", "cancelled"]],
] as const)("moves to %s only from %j", async (status, from) => {
  query.mockResolvedValue({ rows: [{ ...reservation, status }] });

  expect(await updateReservationStatus(1, status)).toMatchObject({ status });
  expect(query).toHaveBeenCalledExactlyOnceWith(expect.any(String), [
    1,
    status,
    from,
  ]);
});

it("tells a forbidden change from an unknown reservation", async () => {
  query.mockResolvedValueOnce({ rows: [] });
  query.mockResolvedValueOnce({ rows: [{}] });
  expect(await updateReservationStatus(1, "booked")).toBe("conflict");

  query.mockResolvedValue({ rows: [] });
  expect(await updateReservationStatus(1, "booked")).toBe("not_found");
});
