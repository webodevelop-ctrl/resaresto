import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { listReservations, Reservation } from "@/lib/reservations";
import { createSessionToken, SESSION_COOKIE } from "@/lib/session";
import { createExportHandler } from "./handler";

const listDouble = vi.fn<typeof listReservations>();
const GET = createExportHandler({ listReservations: listDouble });

const HEADER = "Heure;Personnes;Nom;E-mail;Téléphone\r\n";
const reservation: Reservation = {
  id: 1,
  date: "2026-01-15",
  time: "20:00",
  partySize: 4,
  name: "Zoé",
  email: "zoe@example.com",
  phone: "+33 1 99 00 00 00",
  note: "Près de la fenêtre",
  status: "booked",
  createdAt: new Date("2026-01-14T10:00:00Z"),
};

beforeEach(() => {
  listDouble.mockReset();
  vi.stubEnv("SESSION_SECRET", "a".repeat(32));
});
afterEach(() => {
  vi.unstubAllEnvs();
});

function get(query: string, connected = true) {
  const headers: HeadersInit = connected
    ? { cookie: `${SESSION_COOKIE}=${createSessionToken(1)}` }
    : {};
  return GET(
    new NextRequest(`http://localhost:3000/api/reservations/export${query}`, {
      headers,
    }),
  );
}

async function exportText(reservations: Reservation[]) {
  listDouble.mockResolvedValue(reservations);
  const response = await get("?date=2026-01-15");
  // text() would drop the byte order mark.
  return new TextDecoder("utf-8", { ignoreBOM: true }).decode(
    await response.arrayBuffer(),
  );
}

describe("GET", () => {
  it("answers 401 without a session", async () => {
    expect((await get("?date=2026-01-15", false)).status).toBe(401);
    expect(listDouble).not.toHaveBeenCalled();
  });

  it("downloads the reservations of a day", async () => {
    listDouble.mockResolvedValue([reservation]);

    const response = await get("?date=2026-01-15");

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe(
      "text/csv; charset=utf-8",
    );
    expect(response.headers.get("content-disposition")).toBe(
      'attachment; filename="reservations-2026-01-15.csv"',
    );
    expect(listDouble).toHaveBeenCalledExactlyOnceWith("2026-01-15");
    expect(await exportText([reservation])).toBe(
      `\uFEFF${HEADER}20:00;4;Zoé;zoe@example.com;+33 1 99 00 00 00\r\n`,
    );
  });

  it("leaves cancelled reservations out, and a missing email empty", async () => {
    const text = await exportText([
      { ...reservation, status: "cancelled" },
      { ...reservation, name: "Sacha", email: null, status: "no_show" },
    ]);

    expect(text).toBe(`\uFEFF${HEADER}20:00;4;Sacha;;+33 1 99 00 00 00\r\n`);
  });

  it("quotes separators and quotation marks", async () => {
    const text = await exportText([{ ...reservation, name: 'Zoé "Z"; Léo' }]);

    expect(text).toContain(';4;"Zoé ""Z""; Léo";zoe@');
  });

  it("does not let a name or an email become a formula", async () => {
    const text = await exportText([
      { ...reservation, name: "=1+1", email: "@zoe@example.com" },
    ]);

    expect(text).toContain(";'=1+1;'@zoe@example.com;");
  });

  it.each([
    ["Zoé,=1+1", ";Zoé,'=1+1;"],
    ["Zoé, =1+1", ";Zoé, '=1+1;"],
    ["Zoé\t@A1", ";Zoé\t'@A1;"],
    ['Zoé,"=1+1', ';"Zoé,""\'=1+1";'],
    ["Dupont, Anne-Marie", ";Dupont, Anne-Marie;"],
  ])("keeps %j safe when split on another separator", async (name, cell) => {
    expect(await exportText([{ ...reservation, name }])).toContain(cell);
  });

  it.each(["", "?date=2026-02-30"])("answers 400 to %j", async (query) => {
    expect((await get(query)).status).toBe(400);
    expect(listDouble).not.toHaveBeenCalled();
  });
});
