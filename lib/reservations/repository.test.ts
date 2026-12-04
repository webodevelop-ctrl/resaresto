import type { Pool } from "pg";
import { describe, expect, it, vi } from "vitest";
import { createReservationsRepository } from "./repository";

function setup(rows: object[]) {
  const query = vi.fn().mockResolvedValue({ rows });
  const connect = vi.fn().mockResolvedValue({ query, release: vi.fn() });
  const db = { query, connect } as unknown as Pick<Pool, "query" | "connect">;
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

    await repository.create(input, null);

    // The first call is BEGIN.
    expect(query.mock.calls[1][1]).toEqual([
      5, // Friday
      "20:00",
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

  it("looks a reservation up by the hash of its token", async () => {
    const { query, repository } = setup([{ id: 1 }]);

    await repository.findByTokenHash("hash");

    expect(query).toHaveBeenCalledWith(
      expect.stringContaining("cancel_token_hash = $1"),
      ["hash"],
    );
  });

  it("returns null for what does not exist", async () => {
    const { repository } = setup([]);

    await expect(repository.find(1)).resolves.toBeNull();
    await expect(repository.create(input, null)).resolves.toBeNull();
  });
});
