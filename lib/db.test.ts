import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { Pool, setTypeParser } = vi.hoisted(() => ({
  Pool: vi.fn(),
  setTypeParser: vi.fn(),
}));

vi.mock("pg", () => ({
  default: { Pool, types: { builtins: { DATE: 1082 }, setTypeParser } },
}));

beforeEach(() => {
  vi.resetAllMocks();
  vi.resetModules();
  vi.stubEnv("DATABASE_URL", "postgresql://test@localhost/test");
  delete (globalThis as { pgPool?: unknown }).pgPool;
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("db", () => {
  it("creates a single pool from DATABASE_URL, even after a reload", async () => {
    const first = await import("./db");
    vi.resetModules();
    const second = await import("./db");

    expect(second.pool).toBe(first.pool);
    expect(Pool).toHaveBeenCalledTimes(1);
    expect(Pool).toHaveBeenCalledWith({
      connectionString: "postgresql://test@localhost/test",
    });
  });

  it("reads date columns as text", async () => {
    await import("./db");
    const [oid, parse] = setTypeParser.mock.calls[0];

    expect(oid).toBe(1082);
    expect(parse("2026-12-04")).toBe("2026-12-04");
  });
});
