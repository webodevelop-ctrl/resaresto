import { readdir } from "node:fs/promises";
import { beforeEach, expect, it, vi } from "vitest";
import { checkDatabase } from "./health";

const query = vi.hoisted(() => vi.fn());
vi.mock("./db", () => ({ getPool: () => ({ query }) }));

const shipped = (await readdir("migrations")).sort();

beforeEach(() => {
  query.mockReset();
});

it("accepts a database with every migration of the repository", async () => {
  query.mockResolvedValue({ rows: shipped.map((name) => ({ name })) });

  await expect(checkDatabase()).resolves.toBeUndefined();
});

it("rejects a database without the latest migration, and names it", async () => {
  query.mockResolvedValue({
    rows: shipped.slice(0, -1).map((name) => ({ name })),
  });

  await expect(checkDatabase()).rejects.toThrow(
    `pending migrations: ${shipped.at(-1)}`,
  );
});

// The previous version must stay healthy once the next migration is applied.
it("accepts a database ahead of the code", async () => {
  query.mockResolvedValue({
    rows: [...shipped, "99990101000000_later.sql"].map((name) => ({ name })),
  });

  await expect(checkDatabase()).resolves.toBeUndefined();
});

it("rejects when the database fails", async () => {
  query.mockRejectedValue(new Error("connect ECONNREFUSED"));

  await expect(checkDatabase()).rejects.toThrow("ECONNREFUSED");
});
