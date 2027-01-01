import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createCancelToken, hashCancelToken } from "@/lib/cancel-token";
import type {
  cancelReservationByToken,
  findReservationByToken,
  Reservation,
} from "@/lib/reservations";
import { createDeleteHandler, createGetHandler } from "./handler";

const findDouble = vi.fn<typeof findReservationByToken>();
const cancelDouble = vi.fn<typeof cancelReservationByToken>();
const sendDouble = vi.fn();
const GET = createGetHandler({ findReservationByToken: findDouble });
const DELETE = createDeleteHandler({
  cancelReservationByToken: cancelDouble,
  sendCancellation: sendDouble,
});

const token = createCancelToken();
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
const cancelled: Reservation = { ...reservation, status: "cancelled" };

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers({ now: new Date("2026-01-14T10:00:00Z") });
});
afterEach(() => {
  vi.useRealTimers();
});

const call = (
  handler: typeof GET,
  value = token,
  headers: Record<string, string> = {},
) =>
  handler(new Request("http://localhost:3000", { headers }), {
    params: Promise.resolve({ token: value }),
  });

it("shows the reservation, without id or contact details", async () => {
  findDouble.mockResolvedValue(reservation);

  const response = await call(GET);

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    date: "2026-01-15",
    time: "20:00",
    partySize: 4,
    name: "Camille",
    note: null,
    status: "booked",
    cancellable: true,
  });
  expect(findDouble).toHaveBeenCalledExactlyOnceWith(hashCancelToken(token));
  expect(sendDouble).not.toHaveBeenCalled();
});

it("cancels, and emails it only the first time", async () => {
  cancelDouble.mockResolvedValueOnce({ reservation: cancelled, changed: true });
  cancelDouble.mockResolvedValueOnce({
    reservation: cancelled,
    changed: false,
  });

  for (const response of [await call(DELETE), await call(DELETE)]) {
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      status: "cancelled",
      cancellable: false,
    });
  }
  expect(sendDouble).toHaveBeenCalledExactlyOnceWith(cancelled);
});

it("answers 409 when it is too late", async () => {
  cancelDouble.mockResolvedValue("conflict");

  expect((await call(DELETE)).status).toBe(409);
  expect(sendDouble).not.toHaveBeenCalled();
});

it("answers 404 to an unknown link", async () => {
  findDouble.mockResolvedValue(null);
  cancelDouble.mockResolvedValue("not_found");

  expect((await call(GET)).status).toBe(404);
  expect((await call(DELETE)).status).toBe(404);
});

it("does not look for a malformed token", async () => {
  expect((await call(GET, "abc")).status).toBe(404);
  expect((await call(DELETE, "abc")).status).toBe(404);
  expect(findDouble).not.toHaveBeenCalled();
  expect(cancelDouble).not.toHaveBeenCalled();
});

it.each([
  [
    "in French by default",
    {},
    "Ce lien ne correspond à aucune réservation. Vérifiez qu'il est complet, ou appelez-nous au 01 99 00 12 34.",
    "Cette réservation ne peut plus être annulée en ligne. Appelez-nous au 01 99 00 12 34.",
  ],
  [
    "in French to an English browser",
    { "Accept-Language": "en-US" },
    "Ce lien ne correspond à aucune réservation. Vérifiez qu'il est complet, ou appelez-nous au 01 99 00 12 34.",
    "Cette réservation ne peut plus être annulée en ligne. Appelez-nous au 01 99 00 12 34.",
  ],
  [
    "in English to an English page",
    { "X-Lang": "en" },
    "This link doesn't match any booking. Check that it is complete, or call us on 01 99 00 12 34.",
    "This booking can no longer be cancelled online. Please call us on 01 99 00 12 34.",
  ],
])("explains errors %s", async (_label, headers, unknown, tooLate) => {
  findDouble.mockResolvedValue(null);
  cancelDouble.mockResolvedValueOnce("not_found");
  cancelDouble.mockResolvedValueOnce("conflict");
  const read = async (handler: typeof GET, value?: string) =>
    (await call(handler, value, headers)).json();

  expect(await read(GET, "abc")).toEqual({ error: unknown });
  expect(await read(GET)).toEqual({ error: unknown });
  expect(await read(DELETE, "abc")).toEqual({ error: unknown });
  expect(await read(DELETE)).toEqual({ error: unknown });
  expect(await read(DELETE)).toEqual({ error: tooLate });
});
