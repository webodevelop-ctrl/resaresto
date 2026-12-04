import { describe, expect, it, vi } from "vitest";
import { transitionError } from "../lib/reservations/status";
import { demoReservations, openingDays, seedDemoData } from "./demo-data";
import type { Queryable } from "./migrations";

// 2026-12-04 is a Friday: one day per case of the week.
const week = [4, 5, 6, 7, 8, 9, 10].map(
  (day) => `2026-12-${String(day).padStart(2, "0")}`,
);

const covers = (today: string, day: number, time: string) =>
  demoReservations(today)
    .filter(
      (r) =>
        r.date === openingDays(today)[day] &&
        r.time === time &&
        r.status !== "cancelled",
    )
    .reduce((sum, r) => sum + r.partySize, 0);

describe("openingDays", () => {
  it.each([
    ["2026-12-04", ["2026-12-04", "2026-12-05"]], // Friday
    ["2026-12-05", ["2026-12-05", "2026-12-08"]], // Saturday
    ["2026-12-06", ["2026-12-08", "2026-12-09"]], // Sunday
    ["2026-12-07", ["2026-12-08", "2026-12-09"]], // Monday
  ])("from %s", (today, days) => {
    expect(openingDays(today)).toEqual(days);
  });
});

describe.each(week)("demoReservations on %s", (today) => {
  const reservations = demoReservations(today);

  it("has ten reservations over the two days", () => {
    expect(reservations).toHaveLength(10);
    expect([...new Set(reservations.map((r) => r.date))]).toEqual(
      openingDays(today),
    );
  });

  it("has 6 covers at 20:00 the first day and a full slot", () => {
    expect(covers(today, 0, "20:00")).toBe(6);
    expect(covers(today, 0, "12:30")).toBe(10);
  });

  it("only has statuses the rules can produce", () => {
    for (const { status, date } of reservations) {
      if (status !== "confirmed") {
        expect(transitionError("confirmed", status, date, today)).toBeNull();
      }
    }
  });
});

function fakeClient({ slotMissing = false } = {}) {
  const query = vi.fn<Queryable["query"]>(async (text) => ({
    rows: text.includes("RETURNING id") && !slotMissing ? [{ id: 1 }] : [],
  }));
  const statements = () =>
    query.mock.calls.map(([text]) => text.trim().split(/\s+/, 3).join(" "));
  return { query, statements };
}

const options = {
  today: "2026-12-04",
  hashPassword: async (password: string) => `hashed:${password}`,
  environment: "development",
  databaseUrl: "postgresql://user:secret@localhost:5432/resaresto",
};

describe("seedDemoData", () => {
  it("resets everything in one transaction, in order", async () => {
    const client = fakeClient();

    await expect(seedDemoData(client, options)).resolves.toBe(10);

    expect(client.statements()).toEqual([
      "BEGIN",
      "INSERT INTO users",
      "UPDATE slots SET",
      "DELETE FROM reservations",
      ...Array(10).fill("INSERT INTO reservations"),
      "COMMIT",
    ]);
  });

  it("creates the demo account only if it is missing", async () => {
    const client = fakeClient();

    await seedDemoData(client, options);

    expect(client.query).toHaveBeenCalledWith(
      expect.stringContaining("ON CONFLICT (email) DO NOTHING"),
      ["demo@example.com", "hashed:demo1234"],
    );
    expect(client.query).toHaveBeenCalledWith(
      "UPDATE slots SET capacity = $1",
      [10],
    );
  });

  it("rolls back when a slot is missing", async () => {
    const client = fakeClient({ slotMissing: true });

    await expect(seedDemoData(client, options)).rejects.toThrow("Créneau");

    expect(client.statements().at(-1)).toBe("ROLLBACK");
    expect(client.statements()).not.toContain("COMMIT");
  });

  it("refuses to run in production, without touching anything", async () => {
    const client = fakeClient();

    await expect(
      seedDemoData(client, { ...options, environment: "production" }),
    ).rejects.toThrow("production");
    expect(client.query).not.toHaveBeenCalled();
  });

  it.each([
    "postgresql://user:secret@127.0.0.1/resaresto",
    "postgresql://user:secret@[::1]:5432/resaresto",
  ])("accepts the local database %s", async (databaseUrl) => {
    await expect(
      seedDemoData(fakeClient(), { ...options, databaseUrl }),
    ).resolves.toBe(10);
  });

  it.each([
    undefined,
    "",
    "pas une adresse",
    "postgresql://user:secret@db.example.com:5432/resaresto",
    "postgresql://user:secret@localhost.example.com/resaresto",
    "postgresql://user:secret@localhost/resaresto?host=db.example.com",
    "postgresql:///resaresto",
  ])("refuses the database %j, even without NODE_ENV", async (databaseUrl) => {
    const client = fakeClient();

    const run = seedDemoData(client, {
      ...options,
      environment: undefined,
      databaseUrl,
    });

    await expect(run).rejects.toThrow("base locale");
    await expect(run).rejects.not.toThrow("secret");
    expect(client.query).not.toHaveBeenCalled();
  });
});
