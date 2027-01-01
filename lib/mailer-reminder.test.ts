import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { sendReminder } from "./mailer";

const sendMail = vi.hoisted(() => vi.fn());
vi.mock("nodemailer", () => ({
  default: { createTransport: () => ({ sendMail }) },
}));

const booking = {
  date: "2026-01-15",
  time: "20:00",
  partySize: 4,
  name: "Camille <b>",
  email: "camille@example.com",
};

beforeEach(() => {
  sendMail.mockReset();
  sendMail.mockResolvedValue({});
  vi.stubEnv("APP_URL", "https://chezlina.example/");
  vi.stubEnv("SMTP_HOST", "smtp.example.com");
  vi.stubEnv("SMTP_PORT", "");
  vi.stubEnv("SMTP_USER", "");
});
afterEach(() => {
  vi.unstubAllEnvs();
});

it("reminds the table of the next day", async () => {
  await sendReminder(booking);

  const message = sendMail.mock.calls[0][0];
  expect(message.to.address).toBe("camille@example.com");
  expect(message.subject).toBe(
    "[Chez Lina] Rappel : votre table de demain à 20h00",
  );
  expect(message.text).toContain("jeudi 15 janvier à 20h00, pour 4 personnes");
  expect(message.html).toContain("Camille &lt;b&gt;");
});

it("gives the phone of the restaurant, and no link to the reservation", async () => {
  await sendReminder(booking);

  const { text } = sendMail.mock.calls[0][0];
  expect(text).toContain("01 99 00 12 34");
  expect(text).not.toContain("/reservation/");
});

it("sends nothing without an address", async () => {
  await sendReminder({ ...booking, email: null });

  expect(sendMail).not.toHaveBeenCalled();
});
