import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { sendCancellation, sendConfirmation } from "./mailer";

const sendMail = vi.hoisted(() => vi.fn());
const createTransport = vi.hoisted(() => vi.fn(() => ({ sendMail })));
vi.mock("nodemailer", () => ({ default: { createTransport } }));

const booking = {
  date: "2026-01-15",
  time: "20:00",
  partySize: 4,
  name: "Camille <b>",
  email: "camille@example.com",
};
const info = vi.spyOn(console, "info").mockImplementation(() => {});
const error = vi.spyOn(console, "error").mockImplementation(() => {});

beforeEach(() => {
  vi.clearAllMocks();
  sendMail.mockResolvedValue({});
  vi.stubEnv("APP_URL", "https://chezlina.example/");
  vi.stubEnv("SMTP_HOST", "smtp.example.com");
  vi.stubEnv("SMTP_PORT", "");
  vi.stubEnv("SMTP_USER", "");
});
afterEach(() => {
  vi.unstubAllEnvs();
});

it("confirms the table", async () => {
  await sendConfirmation(booking, "secret");

  const message = sendMail.mock.calls[0][0];
  expect(message.to.address).toBe("camille@example.com");
  expect(message.subject).toBe(
    "[Chez Lina] Votre table du jeudi 15 janvier à 20h00",
  );
  expect(message.text).toContain("4 personnes");
  expect(message.html).toContain("Camille &lt;b&gt;");
});

it("gives the link to cancel in the confirmation, in text and in HTML", async () => {
  await sendConfirmation(booking, "secret");

  const message = sendMail.mock.calls[0][0];
  const url = "https://chezlina.example/reservation/secret";
  expect(message.text).toContain(`Voir ou annuler ma réservation : ${url}`);
  expect(message.html).toContain(`href="${url}"`);
});

it("announces a cancellation", async () => {
  await sendCancellation(booking);

  const message = sendMail.mock.calls[0][0];
  expect(message.subject).toBe("[Chez Lina] Votre réservation est annulée");
  expect(message.text).toContain("https://chezlina.example/reserver");
});

it("escapes the name in the cancellation too", async () => {
  await sendCancellation(booking);

  expect(sendMail.mock.calls[0][0].html).toContain("Camille &lt;b&gt;");
});

it("sends nothing without an address", async () => {
  await sendConfirmation({ ...booking, email: null }, "secret");
  await sendCancellation({ ...booking, email: null });

  expect(sendMail).not.toHaveBeenCalled();
});

it("requires TLS before sending a password", async () => {
  vi.stubEnv("SMTP_USER", "lina");
  vi.stubEnv("SMTP_PASSWORD", "password");
  await sendCancellation(booking);

  expect(createTransport).toHaveBeenCalledWith(
    expect.objectContaining({
      port: 587,
      requireTLS: true,
      auth: { user: "lina", pass: "password" },
    }),
  );
});

it.each([
  ["development", true],
  ["production", false],
])("writes to the log without SMTP, in %s", async (env, hasLink) => {
  vi.stubEnv("SMTP_HOST", "");
  vi.stubEnv("NODE_ENV", env);
  await sendConfirmation(booking, "secret");

  expect(sendMail).not.toHaveBeenCalled();
  const line = info.mock.calls[0][0];
  expect(line).toContain("Votre table du jeudi 15 janvier à 20h00");
  expect(line.includes("/reservation/secret")).toBe(hasLink);
  expect(line).not.toContain("amille");
});

it("logs a failure without the address, and does not throw", async () => {
  sendMail.mockRejectedValue(
    Object.assign(new Error("550 <camille@example.com>"), {
      code: "EENVELOPE",
      responseCode: 550,
    }),
  );
  await sendConfirmation(booking, "secret");

  expect(error).toHaveBeenCalledExactlyOnceWith(
    "Échec de l'envoi d'un e-mail : EENVELOPE 550",
  );
});
