import type { Pool } from "pg";
import { describe, expect, it, vi } from "vitest";
import { createReservationsRepository } from "./repository";

function setup(rows: object[]) {
  const query = vi.fn().mockResolvedValue({ rows });
  const db = { query } as unknown as Pick<Pool, "query">;
  return { query, repository: createReservationsRepository(db) };
}

const input = {
  date: "2026-12-04",
  time: "20:00",
  partySize: 2,
  name: "Camille",
  email: null,
  phone: "0612345678",
  note: null,
  source: "phone" as const,
};

describe("reservations repository", () => {
  it("finds the slot from the weekday and the time", async () => {
    const { query, repository } = setup([{ id: 1 }]);

    await repository.create(input);

    expect(query.mock.calls[0][1]).toEqual([
      5, // Friday
      "20:00",
      "2026-12-04",
      2,
      "Camille",
      null,
      "0612345678",
      null,
      "phone",
    ]);
  });

  it("changes a status only from the expected one", async () => {
    const { query, repository } = setup([]);

    await expect(
      repository.updateStatus(3, "confirmed", "arrived"),
    ).resolves.toBeNull();
    expect(query).toHaveBeenCalledWith(expect.stringContaining("status = $2"), [
      3,
      "confirmed",
      "arrived",
    ]);
  });

  it("returns null for what does not exist", async () => {
    const { repository } = setup([]);

    await expect(repository.find(1)).resolves.toBeNull();
    await expect(repository.create(input)).resolves.toBeNull();
  });
});
