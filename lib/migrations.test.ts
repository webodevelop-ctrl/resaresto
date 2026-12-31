import { describe, expect, it } from "vitest";
import { parseMigration } from "./migrations";

describe("parseMigration", () => {
  it("separates the up and down blocks", () => {
    const sql = "-- up\nCREATE TABLE a ();\n\n-- down\nDROP TABLE a;\n";

    expect(parseMigration(sql)).toEqual({
      up: "CREATE TABLE a ();",
      down: "DROP TABLE a;",
    });
  });

  it.each([
    ["no block", "CREATE TABLE a ();"],
    ["no down block", "-- up\nCREATE TABLE a ();"],
    ["an empty up block", "-- up\n\n-- down\nDROP TABLE a;"],
  ])("rejects a file with %s", (_label, sql) => {
    expect(() => parseMigration(sql)).toThrow();
  });
});
