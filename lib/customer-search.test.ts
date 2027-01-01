import { beforeEach, expect, it, vi } from "vitest";
import { searchCustomers, SEARCH_LIMIT } from "./customer-search";

const query = vi.hoisted(() => vi.fn());
vi.mock("./db", () => ({ getPool: () => ({ query }) }));

const match = {
  id: 1,
  date: "2026-01-15",
  time: "20:00",
  partySize: 4,
  name: "Camille Exemple",
  phone: "01 99 00 00 01",
  status: "arrived",
};

beforeEach(() => {
  query.mockReset();
});

it("returns the matches and how many there are in all", async () => {
  query.mockResolvedValue({ rows: [{ ...match, total: 73 }] });

  expect(await searchCustomers("camille")).toEqual({
    total: 73,
    matches: [match],
  });
  expect(query).toHaveBeenCalledWith(expect.stringContaining("ILIKE"), [
    "camille",
    SEARCH_LIMIT,
  ]);
});

it("finds nothing", async () => {
  query.mockResolvedValue({ rows: [] });

  expect(await searchCustomers("zzz")).toEqual({ total: 0, matches: [] });
});

it("searches % and _ as they are", async () => {
  query.mockResolvedValue({ rows: [] });
  await searchCustomers("100%_a\\");

  expect(query.mock.calls[0][1][0]).toBe("100\\%\\_a\\\\");
});
