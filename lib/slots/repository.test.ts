import type { Pool } from "pg";
import { describe, expect, it, vi } from "vitest";
import { createSlotsRepository } from "./repository";

function setup(result: object) {
  const query = vi.fn().mockResolvedValue(result);
  const db = { query } as unknown as Pick<Pool, "query">;
  return { query, repository: createSlotsRepository(db) };
}

const updates = [
  { id: 1, capacity: 0 },
  { id: 2, capacity: 12 },
];

describe("slots repository", () => {
  it("lists the slots", async () => {
    const slot = { id: 1, weekday: 2, time: "12:00", capacity: 10 };

    await expect(setup({ rows: [slot] }).repository.list()).resolves.toEqual([
      slot,
    ]);
  });

  it("updates with query parameters", async () => {
    const { query, repository } = setup({ rowCount: 2 });

    await expect(repository.updateCapacities(updates)).resolves.toBe(true);
    expect(query).toHaveBeenCalledWith(expect.stringContaining("unnest"), [
      [1, 2],
      [0, 12],
    ]);
  });

  it("reports a missing slot", async () => {
    const { repository } = setup({ rowCount: 0 });

    await expect(repository.updateCapacities(updates)).resolves.toBe(false);
  });
});
