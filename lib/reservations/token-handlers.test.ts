import { describe, expect, it, vi } from "vitest";
import type { Reservation, ReservationsRepository } from "./repository";
import { createCancelToken, hashCancelToken } from "./token";
import { createTokenHandlers } from "./token-handlers";

const today = "2026-12-04";
const token = createCancelToken();

function setup(changes: Partial<Reservation> = {}) {
  const stored: Reservation = {
    id: 3,
    date: today,
    time: "20:00",
    partySize: 2,
    name: "Camille",
    email: "camille@example.com",
    phone: "0612345678",
    note: null,
    source: "online",
    status: "confirmed",
    ...changes,
  };
  const repository = {
    findByTokenHash: vi.fn(async (hash: string) =>
      hash === hashCancelToken(token) ? stored : null,
    ),
    updateStatus: vi.fn<ReservationsRepository["updateStatus"]>(
      async (_id, _from, to) => ({ ...stored, status: to }),
    ),
  } as unknown as ReservationsRepository;
  const mailer = { sendCancellation: vi.fn(async () => true) };
  const handlers = createTokenHandlers({
    repository,
    mailer,
    today: () => today,
  });
  return { handlers, repository, mailer };
}

describe("cancellation token", () => {
  it("is long, random and not stored as is", () => {
    expect(token).toMatch(/^[\w-]{43}$/);
    expect(createCancelToken()).not.toBe(token);
    expect(hashCancelToken(token)).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("GET /api/reservations/token/:token", () => {
  it("shows the reservation without cancelling it", async () => {
    const { handlers, repository, mailer } = setup();

    const response = await handlers.GET(token);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.cancellable).toBe(true);
    expect(data.reservation).not.toHaveProperty("id");
    expect(repository.updateStatus).not.toHaveBeenCalled();
    expect(mailer.sendCancellation).not.toHaveBeenCalled();
  });

  it.each([
    ["online", "Une chaise haute"],
    ["phone", null],
  ] as const)(
    "gives the note of an %s reservation: %j",
    async (source, note) => {
      const { handlers } = setup({ source, note: "Une chaise haute" });

      const data = await (await handlers.GET(token)).json();

      expect(data.reservation.note).toBe(note);
    },
  );

  it.each(["", "abc", createCancelToken()])(
    "answers 404 to the token %j",
    async (unknown) => {
      expect((await setup().handlers.GET(unknown)).status).toBe(404);
      expect((await setup().handlers.DELETE(unknown)).status).toBe(404);
    },
  );
});

describe("DELETE /api/reservations/token/:token", () => {
  it("cancels and sends the e-mail", async () => {
    const { handlers, repository, mailer } = setup();

    const response = await handlers.DELETE(token);

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      reservation: { status: "cancelled" },
      cancellable: false,
      emailSent: true,
    });
    expect(repository.updateStatus).toHaveBeenCalledWith(
      3,
      "confirmed",
      "cancelled",
    );
    expect(mailer.sendCancellation).toHaveBeenCalledOnce();
  });

  it.each([
    ["cancelled", today],
    ["arrived", today],
    ["no_show", today],
    ["confirmed", "2026-12-03"],
  ] as const)("refuses a %s reservation of %s", async (status, date) => {
    const { handlers, repository, mailer } = setup({ status, date });

    expect((await handlers.DELETE(token)).status).toBe(409);
    expect(repository.updateStatus).not.toHaveBeenCalled();
    expect(mailer.sendCancellation).not.toHaveBeenCalled();
  });

  it("sends nothing when the status changed meanwhile", async () => {
    const { handlers, repository, mailer } = setup();
    vi.mocked(repository.updateStatus).mockResolvedValueOnce(null);

    expect((await handlers.DELETE(token)).status).toBe(409);
    expect(mailer.sendCancellation).not.toHaveBeenCalled();
  });
});
