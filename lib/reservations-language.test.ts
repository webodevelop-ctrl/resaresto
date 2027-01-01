import { beforeEach, expect, it, vi } from "vitest";
import { listReservations } from "./reservations";

const query = vi.hoisted(() => vi.fn());
vi.mock("./db", () => ({ getPool: () => ({ query }) }));

beforeEach(() => {
  query.mockReset();
});

it("reads the language of each reservation", async () => {
  query.mockResolvedValue({
    rows: [{ id: 1, name: "Camille", language: "en" }],
  });

  const [reservation] = await listReservations("2026-01-15");

  expect(reservation.language).toBe("en");
  expect(query.mock.calls[0][0]).toContain("r.language");
});
