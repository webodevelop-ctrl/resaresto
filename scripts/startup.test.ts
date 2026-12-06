import { describe, expect, it, vi } from "vitest";
import type { Queryable } from "./migrations";
import { seedDemoDataIfEmpty, waitForDatabase } from "./startup";

describe("waitForDatabase", () => {
  const quiet = { sleep: async () => {}, log: () => {} };

  it("returns as soon as the database answers", async () => {
    const ping = vi
      .fn<() => Promise<unknown>>()
      .mockRejectedValueOnce(new Error("paused"))
      .mockRejectedValueOnce(new Error("paused"))
      .mockResolvedValue(1);
    await waitForDatabase(ping, quiet);
    expect(ping).toHaveBeenCalledTimes(3);
  });

  it("gives up with the last error after the attempts", async () => {
    const ping = vi.fn().mockRejectedValue(new Error("down"));
    await expect(
      waitForDatabase(ping, { ...quiet, attempts: 3 }),
    ).rejects.toThrow("down");
    expect(ping).toHaveBeenCalledTimes(3);
  });
});

describe("seedDemoDataIfEmpty", () => {
  const options = {
    today: "2026-12-04",
    hashPassword: async (password: string) => `hashed:${password}`,
  };
  const clientWith = (total: string) => {
    const query = vi.fn<Queryable["query"]>(async (text) => ({
      rows: text.includes("count(*)")
        ? [{ total }]
        : text.includes("RETURNING id")
          ? [{ id: 1 }]
          : [],
    }));
    return { query };
  };

  it("leaves a database that holds something alone", async () => {
    const client = clientWith("3");
    expect(await seedDemoDataIfEmpty(client, options)).toBeNull();
    expect(client.query).toHaveBeenCalledTimes(1);
  });

  it("seeds an empty database, even a remote one", async () => {
    const client = clientWith("0");
    expect(await seedDemoDataIfEmpty(client, options)).toBe(10);
    const statements = client.query.mock.calls.map(([text]) => text.trim());
    expect(statements).toContain("BEGIN");
    expect(statements).toContain("COMMIT");
  });
});
