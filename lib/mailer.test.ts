import { afterEach, describe, expect, it, vi } from "vitest";
import { createMailer, type Message, SEND_TIMEOUT_MS } from "./mailer";
import type { Reservation } from "./reservations/repository";

const reservation: Reservation = {
  id: 7,
  date: "2026-12-04",
  time: "20:00",
  partySize: 2,
  name: "Camille Martin",
  email: "camille@example.com",
  phone: "0612345678",
  note: "Note secrète",
  source: "online",
  status: "confirmed",
};

function setup(env: Record<string, string> = { SMTP_HOST: "smtp.test" }) {
  const sendMail = vi.fn<(message: Message) => Promise<unknown>>(
    async () => ({}),
  );
  const log = vi.fn<(text: string) => void>();
  const logError = vi.fn<(text: string) => void>();
  const mailer = createMailer({
    env,
    createTransport: () => ({ sendMail }),
    log,
    logError,
  });
  return { mailer, sendMail, log, logError };
}

afterEach(() => vi.useRealTimers());

describe("mailer", () => {
  it("sends the confirmation with the link from APP_URL", async () => {
    const { mailer, sendMail } = setup({
      SMTP_HOST: "smtp.test",
      APP_URL: "https://chezlina.test/",
    });

    await expect(mailer.sendConfirmation(reservation, "abc")).resolves.toBe(
      true,
    );

    const message = sendMail.mock.calls[0][0];
    expect(message.to).toEqual({ name: "", address: "camille@example.com" });
    expect(message.subject).toBe(
      "[Chez Lina] Votre table du vendredi 4 décembre à 20h00",
    );
    expect(message.text).toContain("https://chezlina.test/reservation/abc");
    expect(message.text).not.toMatch(/Camille|Note secrète/);
  });

  it("sends the cancellation", async () => {
    const { mailer, sendMail } = setup();

    await mailer.sendCancellation(reservation);

    expect(sendMail.mock.calls[0][0].subject).toBe(
      "[Chez Lina] Votre réservation est annulée",
    );
  });

  it("writes to the log without SMTP_HOST", async () => {
    const { mailer, sendMail, log } = setup({});

    await expect(mailer.sendConfirmation(reservation, "abc")).resolves.toBe(
      false,
    );

    expect(sendMail).not.toHaveBeenCalled();
    expect(log.mock.calls[0][0]).toContain(
      "http://localhost:3000/reservation/abc",
    );
  });

  it("does nothing without an address", async () => {
    const { mailer, sendMail, log } = setup();

    await mailer.sendCancellation({ ...reservation, email: null });

    expect(sendMail).not.toHaveBeenCalled();
    expect(log).not.toHaveBeenCalled();
  });

  it("answers false to a failure, logging no address or link", async () => {
    const { mailer, sendMail, logError } = setup();
    sendMail.mockRejectedValueOnce(
      Object.assign(new Error("camille@example.com"), { code: "EENVELOPE" }),
    );

    await expect(mailer.sendConfirmation(reservation, "abc")).resolves.toBe(
      false,
    );

    expect(logError.mock.calls[0][0]).toContain("EENVELOPE");
    expect(logError.mock.calls[0][0]).not.toMatch(/camille|abc/);
  });

  it("gives up on a silent server", async () => {
    vi.useFakeTimers();
    const { mailer, sendMail } = setup();
    sendMail.mockReturnValueOnce(new Promise(() => {}));

    const sent = mailer.sendCancellation(reservation);
    await vi.advanceTimersByTimeAsync(SEND_TIMEOUT_MS);

    await expect(sent).resolves.toBe(false);
  });

  it("sends no link in production without APP_URL", async () => {
    const { mailer, sendMail } = setup({
      SMTP_HOST: "smtp.test",
      NODE_ENV: "production",
    });

    await expect(mailer.sendConfirmation(reservation, "abc")).resolves.toBe(
      false,
    );
    expect(sendMail).not.toHaveBeenCalled();
  });
});
