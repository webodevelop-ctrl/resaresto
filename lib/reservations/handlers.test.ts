import { describe, expect, it, vi } from "vitest";
import { createReservationsHandlers } from "./handlers";
import type { Reservation, ReservationsRepository } from "./repository";
import { hashCancelToken } from "./token";

const today = "2026-12-04";
const valid = {
  date: today,
  time: "20:00",
  partySize: 2,
  name: "Camille",
  email: "camille@example.com",
  phone: "0612345678",
};

function setup({ signedIn = true } = {}) {
  const stored: Reservation[] = [];
  const mailer = { sendConfirmation: vi.fn(async () => true) };
  const repository: ReservationsRepository = {
    findByTokenHash: vi.fn(async () => null),
    listByDate: vi.fn(async (date) => stored.filter((r) => r.date === date)),
    find: vi.fn(async (id) => stored.find((r) => r.id === id) ?? null),
    create: vi.fn<ReservationsRepository["create"]>(async (input) => {
      if (input.time !== "20:00") return null;
      const reservation: Reservation = {
        ...input,
        id: stored.length + 1,
        status: "confirmed",
      };
      stored.push(reservation);
      return reservation;
    }),
    updateStatus: vi.fn<ReservationsRepository["updateStatus"]>(
      async (id, from, to) => {
        const found = stored.find((r) => r.id === id && r.status === from);
        if (!found) return null;
        found.status = to;
        return found;
      },
    ),
  };
  const handlers = createReservationsHandlers({
    repository,
    getSession: async () => (signedIn ? { userId: 1 } : null),
    mailer,
    today: () => today,
  });
  const json = (method: string, body: unknown) =>
    new Request("http://test/api/reservations", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  const post = (changes: object = {}) =>
    handlers.POST(json("POST", { ...valid, ...changes }));
  const get = (query: string) =>
    handlers.GET(new Request(`http://test/api/reservations${query}`));
  const patch = (id: string, status: unknown) =>
    handlers.PATCH(json("PATCH", { status }), id);

  return { repository, mailer, stored, post, get, patch };
}

describe("POST /api/reservations", () => {
  it.each([
    [false, "online"],
    [true, "phone"],
  ])("signed in: %s gives a %s reservation", async (signedIn, source) => {
    const response = await setup({ signedIn }).post({
      source: signedIn ? "online" : "phone",
    });

    expect(response.status).toBe(201);
    expect((await response.json()).reservation).toMatchObject({
      source,
      status: "confirmed",
    });
  });

  it("refuses 9 people from the public, even claiming to be staff", async () => {
    const { repository, post } = setup({ signedIn: false });

    const response = await post({ partySize: 9, source: "phone" });

    expect(response.status).toBe(400);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("stores the hash of the token that the e-mail carries", async () => {
    const { repository, mailer, post } = setup({ signedIn: false });

    const response = await post();

    expect(await response.json()).toMatchObject({ emailSent: true });
    const [, token] = vi.mocked(mailer.sendConfirmation).mock
      .calls[0] as unknown as [Reservation, string];
    expect(vi.mocked(repository.create).mock.calls[0][1]).toBe(
      hashCancelToken(token),
    );
  });

  it("sends no e-mail and makes no token without an address", async () => {
    const { repository, mailer, post } = setup();

    const response = await post({ email: "" });

    expect(await response.json()).toMatchObject({ emailSent: false });
    expect(vi.mocked(repository.create).mock.calls[0][1]).toBeNull();
    expect(mailer.sendConfirmation).not.toHaveBeenCalled();
  });

  it("keeps the reservation when the e-mail does not leave", async () => {
    const { mailer, stored, post } = setup();
    mailer.sendConfirmation.mockResolvedValueOnce(false);

    const response = await post();

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ emailSent: false });
    expect(stored).toHaveLength(1);
  });

  it("answers 400 to a time that is not a slot", async () => {
    expect((await setup().post({ time: "18:00" })).status).toBe(400);
  });
});

describe("GET /api/reservations", () => {
  it("lists a date, past or future", async () => {
    const { post, get } = setup();
    await post();

    const response = await get(`?date=${today}`);

    expect(response.status).toBe(200);
    expect((await response.json()).reservations).toHaveLength(1);
    expect((await get("?date=2020-01-01")).status).toBe(200);
  });

  it.each(["", "?date=demain"])("answers 400 to %j", async (query) => {
    expect((await setup().get(query)).status).toBe(400);
  });

  it("requires a session", async () => {
    const { repository, get } = setup({ signedIn: false });

    expect((await get(`?date=${today}`)).status).toBe(401);
    expect(repository.listByDate).not.toHaveBeenCalled();
  });
});

describe("PATCH /api/reservations/:id", () => {
  it("changes the status", async () => {
    const { post, patch } = setup();
    await post();

    const response = await patch("1", "arrived");

    expect(response.status).toBe(200);
    expect((await response.json()).reservation.status).toBe("arrived");
  });

  it.each(["arrived", "no_show"])(
    "refuses %s before the day of the reservation",
    async (status) => {
      const { post, patch, stored } = setup();
      await post({ date: "2026-12-05" }); // today is 2026-12-04

      const response = await patch("1", status);

      expect({ code: response.status, status: stored[0].status }).toEqual({
        code: 409,
        status: "confirmed",
      });
    },
  );

  it("keeps a cancellation final", async () => {
    const { post, patch, stored } = setup();
    await post();
    await patch("1", "cancelled");

    expect((await patch("1", "confirmed")).status).toBe(409);
    expect(stored[0].status).toBe("cancelled");
  });

  it("answers 409 when someone else changed it meanwhile", async () => {
    const { post, patch, repository } = setup();
    await post();
    vi.mocked(repository.updateStatus).mockResolvedValueOnce(null);

    expect((await patch("1", "arrived")).status).toBe(409);
  });

  it.each([
    ["abc", "arrived", 400],
    ["0", "arrived", 400],
    ["9999999999", "arrived", 400],
    ["1", "eaten", 400],
    ["42", "arrived", 404],
  ])("id %s and status %s answer %i", async (id, status, code) => {
    expect((await setup().patch(id, status)).status).toBe(code);
  });

  it("requires a session", async () => {
    const { repository, patch } = setup({ signedIn: false });

    expect((await patch("1", "arrived")).status).toBe(401);
    expect(repository.find).not.toHaveBeenCalled();
  });
});
