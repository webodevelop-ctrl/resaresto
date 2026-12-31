import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  insertReservation,
  listReservations,
  Reservation,
  updateReservationStatus,
} from "@/lib/reservations";
import { hashCancelToken } from "@/lib/cancel-token";
import { createRateLimiter } from "@/lib/rate-limit";
import { createSessionToken, SESSION_COOKIE } from "@/lib/session";
import {
  createGetHandler,
  createPatchHandler,
  createPostHandler,
} from "./handler";

const insertDouble = vi.fn<typeof insertReservation>();
const listDouble = vi.fn<typeof listReservations>();
const updateDouble = vi.fn<typeof updateReservationStatus>();
const confirmDouble = vi.fn();
const cancelDouble = vi.fn();
let POST: ReturnType<typeof createPostHandler>;
const GET = createGetHandler({ listReservations: listDouble });
const PATCH = createPatchHandler({
  updateReservationStatus: updateDouble,
  sendCancellation: cancelDouble,
});

const url = "http://localhost:3000/api/reservations";
const input = {
  date: "2026-01-15",
  time: "20:00",
  partySize: 4,
  name: "Camille",
  email: "camille@example.com",
  phone: "01 99 00 00 00",
  note: null,
};
const reservation: Reservation = {
  ...input,
  id: 1,
  status: "booked",
  createdAt: new Date("2026-01-14T10:00:00Z"),
};
const reservationJson = JSON.parse(JSON.stringify(reservation));

beforeEach(() => {
  POST = createPostHandler({
    insertReservation: insertDouble,
    limiter: createRateLimiter({ max: 2, windowMs: 1000 }),
    sendConfirmation: confirmDouble,
  });
  insertDouble.mockReset();
  listDouble.mockReset();
  updateDouble.mockReset();
  confirmDouble.mockReset();
  cancelDouble.mockReset();
  vi.stubEnv("SESSION_SECRET", "a".repeat(32));
  vi.useFakeTimers({ now: new Date("2026-01-14T10:00:00Z") });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

function request(
  path: string,
  {
    connected,
    ...init
  }: { connected: boolean; method?: string; body?: string },
) {
  const headers: HeadersInit = connected
    ? { cookie: `${SESSION_COOKIE}=${createSessionToken(1)}` }
    : {};
  return new NextRequest(`${url}${path}`, { ...init, headers });
}

describe("POST", () => {
  function post(body: object | string, connected = false) {
    return POST(
      request("", {
        connected,
        method: "POST",
        body: typeof body === "string" ? body : JSON.stringify(body),
      }),
    );
  }

  it("books without a session", async () => {
    insertDouble.mockResolvedValue(reservation);

    const response = await post(input);

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(reservationJson);
    // The token is emailed; the database only gets its hash.
    const [emailed, token] = confirmDouble.mock.calls[0];
    expect(emailed).toEqual(reservation);
    expect(insertDouble).toHaveBeenCalledExactlyOnceWith(
      input,
      hashCancelToken(token),
      3,
    );
  });

  it("widens the rules for the team only", async () => {
    insertDouble.mockResolvedValue(reservation);
    const byPhone = { ...input, partySize: 12, email: null };

    expect((await post(byPhone)).status).toBe(400);
    expect(insertDouble).not.toHaveBeenCalled();
    expect((await post(byPhone, true)).status).toBe(201);
    expect(insertDouble).toHaveBeenCalledExactlyOnceWith(byPhone, null, null);
    expect(confirmDouble).not.toHaveBeenCalled();
  });

  it("answers 409 when the email has too many reservations", async () => {
    insertDouble.mockResolvedValue({ tooManyUpcoming: true });

    const response = await post(input);

    expect(response.status).toBe(409);
    expect(await response.json()).toHaveProperty("fields.email");
    expect(confirmDouble).not.toHaveBeenCalled();
  });

  it("answers 429 past the limit of the address, but not to the team", async () => {
    insertDouble.mockResolvedValue(reservation);
    const answers = await Promise.all([post(input), post(input), post(input)]);

    expect(answers.map(({ status }) => status)).toEqual([201, 201, 429]);
    expect(insertDouble).toHaveBeenCalledTimes(2);
    expect((await post(input, true)).status).toBe(201);
  });

  it("only counts what is booked", async () => {
    insertDouble.mockResolvedValueOnce({ seatsLeft: 0 });
    insertDouble.mockResolvedValueOnce(null);
    insertDouble.mockRejectedValueOnce(new Error("no database"));
    insertDouble.mockResolvedValue(reservation);

    expect((await post(input)).status).toBe(409);
    expect((await post(input)).status).toBe(400);
    await expect(post(input)).rejects.toThrow("no database");
    expect((await post(input)).status).toBe(201);
    expect((await post(input)).status).toBe(201);
    expect((await post(input)).status).toBe(429);
  });

  it.each(["{", "{}"])("answers 400 to the body %s", async (body) => {
    const response = await post(body);

    expect(response.status).toBe(400);
    expect(await response.json()).toHaveProperty("fields.date");
    expect(insertDouble).not.toHaveBeenCalled();
  });

  it("answers 400 when the slot does not exist", async () => {
    insertDouble.mockResolvedValue(null);

    const response = await post({ ...input, time: "15:00" });

    expect(response.status).toBe(400);
    expect(confirmDouble).not.toHaveBeenCalled();
    expect(await response.json()).toHaveProperty("fields.time");
  });
});

describe("GET", () => {
  it("lists the reservations of a day", async () => {
    listDouble.mockResolvedValue([reservation]);

    const response = await GET(
      request("?date=2026-01-15", { connected: true }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([reservationJson]);
    expect(listDouble).toHaveBeenCalledExactlyOnceWith("2026-01-15");
  });

  it.each(["", "?date=2026-02-30"])("answers 400 to %j", async (query) => {
    expect((await GET(request(query, { connected: true }))).status).toBe(400);
    expect(listDouble).not.toHaveBeenCalled();
  });

  it("answers 401 without a session", async () => {
    const response = await GET(
      request("?date=2026-01-15", { connected: false }),
    );

    expect(response.status).toBe(401);
    expect(listDouble).not.toHaveBeenCalled();
  });
});

describe("PATCH", () => {
  function patch(id: string, body: string, connected = true) {
    return PATCH(request(`/${id}`, { connected, method: "PATCH", body }), {
      params: Promise.resolve({ id }),
    });
  }

  it("changes the status", async () => {
    updateDouble.mockResolvedValue({
      reservation: { ...reservation, status: "arrived" },
      changed: true,
    });

    const response = await patch("1", '{"status":"arrived"}');

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ id: 1, status: "arrived" });
    expect(updateDouble).toHaveBeenCalledExactlyOnceWith(1, "arrived");
    expect(cancelDouble).not.toHaveBeenCalled();
  });

  it("emails a cancellation once", async () => {
    const cancelled: Reservation = { ...reservation, status: "cancelled" };
    updateDouble.mockResolvedValueOnce({
      reservation: cancelled,
      changed: true,
    });
    updateDouble.mockResolvedValueOnce({
      reservation: cancelled,
      changed: false,
    });

    await patch("1", '{"status":"cancelled"}');
    await patch("1", '{"status":"cancelled"}');

    expect(cancelDouble).toHaveBeenCalledExactlyOnceWith(cancelled);
  });

  it.each([
    ["abc", '{"status":"arrived"}'],
    ["1", "{"],
    ["1", '{"status":"lost"}'],
  ])("answers 400 to the id %s with the body %s", async (id, body) => {
    expect((await patch(id, body)).status).toBe(400);
    expect(updateDouble).not.toHaveBeenCalled();
  });

  it.each([
    ["not_found", 404],
    ["conflict", 409],
    ["too_early", 409],
  ] as const)("turns %s into %d", async (result, status) => {
    updateDouble.mockResolvedValue(result);

    expect((await patch("1", '{"status":"cancelled"}')).status).toBe(status);
  });

  it("answers 401 without a session", async () => {
    expect((await patch("1", '{"status":"arrived"}', false)).status).toBe(401);
    expect(updateDouble).not.toHaveBeenCalled();
  });
});
