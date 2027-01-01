import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { listReservations, Reservation } from "@/lib/reservations";
import type { listSlots } from "@/lib/slots";
import { createGetHandler } from "./handler";

const slotsDouble = vi.fn<typeof listSlots>();
const reservationsDouble = vi.fn<typeof listReservations>();
const GET = createGetHandler({
  listSlots: slotsDouble,
  listReservations: reservationsDouble,
});

const reservation: Reservation = {
  id: 1,
  date: "2026-01-15",
  time: "20:00",
  partySize: 4,
  name: "Camille",
  email: "camille@example.com",
  phone: "01 99 00 00 00",
  note: null,
  status: "booked",
  createdAt: new Date("2026-01-14T10:00:00Z"),
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers({ now: new Date("2026-01-14T10:00:00Z") });
});
afterEach(() => {
  vi.useRealTimers();
});

const get = (query: string, headers: Record<string, string> = {}) =>
  GET(
    new NextRequest(`http://localhost:3000/api/availability${query}`, {
      headers,
    }),
  );

it("gives the seats left at each time, and nothing else", async () => {
  slotsDouble.mockResolvedValue([
    { id: 1, time: "19:30", capacity: 20 },
    { id: 2, time: "20:00", capacity: 20 },
  ]);
  reservationsDouble.mockResolvedValue([
    reservation,
    { ...reservation, id: 2, partySize: 2, status: "no_show" },
    { ...reservation, id: 3, partySize: 8, status: "cancelled" },
  ]);

  const response = await get("?date=2026-01-15", { "X-Lang": "en" });

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual([
    { time: "19:30", remaining: 20 },
    { time: "20:00", remaining: 14 },
  ]);
  expect(reservationsDouble).toHaveBeenCalledExactlyOnceWith("2026-01-15");
});

it.each([
  ["", "Choisissez une date valide.", "Choose a valid date."],
  ["?date=2026-01-13", "Cette date est passée.", "This date has passed."],
  [
    "?date=2026-01-18",
    "Le restaurant est fermé le dimanche et le lundi.",
    "The restaurant is closed on Sundays and Mondays.",
  ],
  [
    "?date=2026-03-17",
    "Les réservations ouvrent 60 jours à l'avance.",
    "Bookings open 60 days in advance.",
  ],
])("answers 400 to %j, in the language of the page", async (query, fr, en) => {
  for (const [headers, error] of [
    [{}, fr],
    [{ "Accept-Language": "en-US" }, fr],
    [{ "X-Lang": "en" }, en],
  ] as const) {
    const response = await get(query, headers);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error });
  }
  expect(slotsDouble).not.toHaveBeenCalled();
  expect(reservationsDouble).not.toHaveBeenCalled();
});
