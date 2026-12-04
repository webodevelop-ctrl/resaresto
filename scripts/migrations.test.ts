import { describe, expect, it, vi } from "vitest";
import { applyMigrations, parseUp, type Queryable } from "./migrations";

const sql = (up: string) => `-- up\n${up}\n-- down\nSELECT 'down';\n`;

function fakeClient(applied: string[] = [], failOn?: string) {
  const query = vi.fn<Queryable["query"]>(async (text) => {
    if (text === failOn) throw new Error("boom");
    const rows = text.startsWith("SELECT name")
      ? applied.map((name) => ({ name }))
      : [];
    return { rows };
  });
  return { query, statements: () => query.mock.calls.map(([text]) => text) };
}

describe("parseUp", () => {
  it("keeps only the up block", () => {
    expect(parseUp("a.sql", sql("SELECT 1;"))).toBe("SELECT 1;");
  });

  it("rejects a migration without a down block", () => {
    expect(() => parseUp("a.sql", "-- up\nSELECT 1;")).toThrow("a.sql");
  });
});

describe("applyMigrations", () => {
  it("applies only pending migrations, in name order", async () => {
    const client = fakeClient(["001.sql"]);

    const applied = await applyMigrations(client, [
      { name: "003.sql", sql: sql("SELECT 3;") },
      { name: "001.sql", sql: sql("SELECT 1;") },
      { name: "002.sql", sql: sql("SELECT 2;") },
    ]);

    expect(applied).toEqual(["002.sql", "003.sql"]);
    expect(client.statements()).not.toContain("SELECT 1;");
    expect(client.statements()).not.toContain("SELECT 'down';");
  });

  it("rolls back a failing migration", async () => {
    const client = fakeClient([], "SELECT broken;");

    await expect(
      applyMigrations(client, [
        { name: "001.sql", sql: sql("SELECT broken;") },
      ]),
    ).rejects.toThrow("boom");

    expect(client.statements().at(-1)).toBe("ROLLBACK");
    expect(client.statements()).not.toContain("COMMIT");
  });
});
