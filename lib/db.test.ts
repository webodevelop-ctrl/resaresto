import pg from "pg";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getPool } from "./db";

const { PoolDouble } = vi.hoisted(() => ({
  PoolDouble: vi.fn(
    class {
      on = vi.fn();
    },
  ),
}));

vi.mock("pg", async (importOriginal) => {
  const { default: actual } = await importOriginal<{ default: typeof pg }>();
  return { default: { types: actual.types, Pool: PoolDouble } };
});

function resetPool() {
  delete (globalThis as { dbPool?: unknown }).dbPool;
  PoolDouble.mockClear();
}

describe("getPool", () => {
  beforeEach(resetPool);
  afterEach(() => {
    resetPool();
    vi.unstubAllEnvs();
  });

  it("creates one pool from DATABASE_URL and reuses it", () => {
    vi.stubEnv("DATABASE_URL", "postgresql://localhost/test");

    expect(getPool()).toBe(getPool());
    expect(PoolDouble).toHaveBeenCalledExactlyOnceWith({
      connectionString: "postgresql://localhost/test",
    });
  });

  it("throws when DATABASE_URL is missing", () => {
    vi.stubEnv("DATABASE_URL", "");

    expect(() => getPool()).toThrow("DATABASE_URL is not set");
    expect(PoolDouble).not.toHaveBeenCalled();
  });
});

describe("date columns", () => {
  it("are read as text", () => {
    const parse = pg.types.getTypeParser(pg.types.builtins.DATE);

    expect(parse("2026-03-29")).toBe("2026-03-29");
  });
});
