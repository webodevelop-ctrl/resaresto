import nodemailer from "nodemailer";
import {
  formatLongDay,
  formatPartySize,
  formatTime,
  RESTAURANT_CITY,
  RESTAURANT_PHONE,
  RESTAURANT_STREET,
} from "./booking.ts";
import type { Reservation } from "./reservations";

type Booking = Pick<
  Reservation,
  "date" | "time" | "partySize" | "name" | "email"
>;

type Link = { label: string; url: string };

type Message = {
  to: string;
  subject: string;
  paragraphs: string[];
  /** The button under the text, for an email that has one. */
  link?: Link;
};

const SIGNATURE = "Chez Lina";
const DEFAULT_PORT = 587;
const TIMEOUT_MS = 10_000;

function getSiteUrl(path: string): string {
  const base =
    process.env.APP_URL || process.env.SITE_URL || "http://localhost:3000";
  return `${base.replace(/\/+$/, "")}${path}`;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function toText({ paragraphs, link }: Message): string {
  return [
    ...paragraphs,
    ...(link ? [`${link.label} : ${link.url}`] : []),
    SIGNATURE,
  ].join("\n\n");
}

function toHtml({ paragraphs, link }: Message): string {
  const body = paragraphs
    .map((text) => `<p>${escapeHtml(text).replaceAll("\n", "<br>")}</p>`)
    .join("\n");
  const button = link
    ? `\n<p><a href="${escapeHtml(link.url)}" style="display:inline-block;padding:16px 24px;background:#0037f5;color:#ffffff;font-weight:bold;text-decoration:none">${escapeHtml(link.label)}</a></p>`
    : "";
  return `<!doctype html>
<html lang="fr">
<body style="margin:0;padding:24px;background:#ffffff;color:#0a0d14;font:16px/1.5 Arial,sans-serif">
${body}${button}
<p><strong>${SIGNATURE}</strong></p>
</body>
</html>`;
}

/**
 * The frame shared by every email: the name of the restaurant in the subject,
 * a greeting, the lines of the message, then its button when it has one.
 */
function compose(
  booking: Booking & { email: string },
  subject: string,
  lines: string[],
  link?: Link,
): Message {
  return {
    to: booking.email,
    subject: `[${SIGNATURE}] ${subject}`,
    paragraphs: [`Bonjour ${booking.name},`, ...lines],
    link,
  };
}

function createTransport(host: string) {
  const port = Number(process.env.SMTP_PORT) || DEFAULT_PORT;
  const user = process.env.SMTP_USER;
  const secure = port === 465;
  return nodemailer.createTransport({
    host,
    port,
    secure,
    // The password never travels in clear. Mailpit has no account, nor TLS.
    ...(user && {
      auth: { user, pass: process.env.SMTP_PASSWORD ?? "" },
      requireTLS: !secure,
    }),
    connectionTimeout: TIMEOUT_MS,
    greetingTimeout: TIMEOUT_MS,
    socketTimeout: TIMEOUT_MS,
  });
}

/**
 * Never throws: the reservation stands even when its email fails. `privateUrl`
 * gives access to a reservation: without SMTP, it is written to the log.
 */
async function send(message: Message, privateUrl?: string): Promise<void> {
  const host = process.env.SMTP_HOST;
  if (!host) {
    // No personal data in the logs, and the link only in development, to be
    // able to follow it.
    const link =
      privateUrl && process.env.NODE_ENV !== "production"
        ? `\n${privateUrl}`
        : "";
    console.info(
      `E-mail non envoyé (SMTP_HOST absent) : ${message.subject}${link}`,
    );
    return;
  }
  try {
    await createTransport(host).sendMail({
      from: process.env.SMTP_FROM || "Chez Lina <reservation@example.com>",
      to: { name: "", address: message.to },
      subject: message.subject,
      text: toText(message),
      html: toHtml(message),
    });
  } catch (error) {
    // The message of the error may quote the address of the customer.
    const { code, responseCode } = error as {
      code?: string;
      responseCode?: number;
    };
    console.error(
      `Échec de l'envoi d'un e-mail : ${[code, responseCode].filter(Boolean).join(" ") || "erreur inconnue"}`,
    );
  }
}

function describeTable({ date, time, partySize }: Booking): string {
  return `${formatLongDay(date)} à ${formatTime(time)}, pour ${formatPartySize(partySize)}`;
}

/**
 * The token goes in the link to see and cancel the reservation. The note is
 * left out: anyone can enter someone else's address. The name is checked for
 * that reason too, when booking.
 */
export async function sendConfirmation(
  booking: Booking,
  token: string,
): Promise<void> {
  const { email } = booking;
  if (!email) return;
  const url = getSiteUrl(`/reservation/${token}`);
  await send(
    compose(
      { ...booking, email },
      `Votre table du ${formatLongDay(booking.date)} à ${formatTime(booking.time)}`,
      [
        `Votre table est réservée : ${describeTable(booking)}.`,
        `${SIGNATURE}\n${RESTAURANT_STREET}, ${RESTAURANT_CITY}\n${RESTAURANT_PHONE}`,
        "Un empêchement ? Vous pouvez annuler jusqu'au jour même avec le lien ci-dessous. Pour un changement, appelez-nous.",
      ],
      { label: "Voir ou annuler ma réservation", url },
    ),
    url,
  );
}

export async function sendCancellation(booking: Booking): Promise<void> {
  const { email } = booking;
  if (!email) return;
  await send(
    compose(
      { ...booking, email },
      "Votre réservation est annulée",
      [
        `Votre réservation est annulée : ${describeTable(booking)}.`,
        `Une question ? Appelez-nous au ${RESTAURANT_PHONE}.`,
      ],
      { label: "Réserver une table", url: getSiteUrl("/reserver") },
    ),
  );
}

/**
 * The day before: the table, and the phone for a change. No link to the
 * reservation: only the hash of its token is stored, so the link cannot be
 * built again.
 */
export async function sendReminder(booking: Booking): Promise<void> {
  if (!booking.email) return;
  await send({
    to: booking.email,
    subject: `[Chez Lina] Rappel : votre table de demain à ${formatTime(booking.time)}`,
    paragraphs: [
      `Bonjour ${booking.name},`,
      `Nous vous attendons demain : ${describeTable(booking)}.`,
      `Un empêchement, un changement ? Appelez-nous au ${RESTAURANT_PHONE}.`,
    ],
    link: { label: "Voir la carte", url: getSiteUrl("/#carte") },
  });
}
