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

    await repository.create(input, null, input.date);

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
    await expect(
      repository.create(input, null, input.date),
    ).resolves.toBeNull();
  });
});

describe("limit of upcoming reservations per address", () => {
  const online = {
    ...input,
    email: "camille@example.com",
    source: "online" as const,
  };

  function book(upcoming: number, reservation = online) {
    const query = vi.fn(async (sql: string, values?: unknown[]) => {
      void values;
      if (sql.includes("FROM slots") && sql.includes("FOR UPDATE")) {
        return { rows: [{ id: 1, capacity: 10 }] };
      }
      if (sql.includes("count(*)")) return { rows: [{ count: upcoming }] };
      if (sql.includes("INSERT")) return { rows: [{ id: 7 }] };
      return { rows: [] };
    });
    const connect = async () => ({ query, release: vi.fn() });
    const db = { query, connect } as unknown as Pick<Pool, "query" | "connect">;
    const repository = createReservationsRepository(db);
    const result = repository.create(reservation, null, "2026-12-01");
    const sent = () => query.mock.calls.map(([sql]) => sql);
    return { query, result, sent };
  }

  it("accepts the third one", async () => {
    await expect(book(2).result).resolves.toEqual({ id: 7 });
  });

  it("refuses the fourth one, without writing", async () => {
    const { result, sent } = book(3);

    await expect(result).resolves.toBe("email_limit");
    expect(sent().some((sql) => sql.includes("INSERT"))).toBe(false);
  });

  it("counts confirmed ones from today, after locking the address", async () => {
    const { query, result, sent } = book(0);
    await result;

    expect(sent()[1]).toContain("pg_advisory_xact_lock");
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining("status = 'confirmed' AND date >= $2"),
      ["camille@example.com", "2026-12-01"],
    );
  });

  it("does not apply to the staff", async () => {
    const { result, sent } = book(3, { ...online, source: "phone" as never });

    await expect(result).resolves.toEqual({ id: 7 });
    expect(sent().join()).not.toMatch(/advisory|count\(\*\)/);
  });
});
