// The e-mails of SPEC.md. Sent over SMTP when SMTP_HOST is set, otherwise
// written to the log. Plain text only: nothing typed by a client is ever HTML.
import nodemailer from "nodemailer";
import { formatDay, formatTime } from "./dashboard/day";
import type { Reservation } from "./reservations/repository";
import { restaurant } from "./restaurant";

type Env = Record<string, string | undefined>;

export type Message = {
  from: string;
  to: { name: string; address: string };
  subject: string;
  text: string;
};

export type Transport = { sendMail: (message: Message) => Promise<unknown> };

type Dependencies = {
  env: Env;
  createTransport?: (env: Env) => Transport;
  log?: (text: string) => void;
  logError?: (text: string) => void;
};

/** Both resolve to true only once an SMTP server took the message. */
export type Mailer = {
  sendConfirmation: (
    reservation: Reservation,
    token: string,
  ) => Promise<boolean>;
  sendCancellation: (reservation: Reservation) => Promise<boolean>;
};

const DEFAULT_FROM = `${restaurant.name} <reservation@example.com>`;
// The browser gives up after 8 seconds: the mail server gets less.
export const SEND_TIMEOUT_MS = 5000;

function smtpTransport(env: Env): Transport {
  const port = Number(env.SMTP_PORT) || 587;
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure: port === 465,
    // Credentials never travel in clear. A local Mailpit has none.
    requireTLS: port !== 465 && Boolean(env.SMTP_USER),
    auth: env.SMTP_USER
      ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }
      : undefined,
    connectionTimeout: SEND_TIMEOUT_MS,
    greetingTimeout: SEND_TIMEOUT_MS,
    socketTimeout: SEND_TIMEOUT_MS,
  });
}

/** Never taken from the request, whose Host header the sender chooses. */
function cancelLink(env: Env, token: string): string {
  const base =
    env.APP_URL ||
    (env.NODE_ENV === "production" ? "" : "http://localhost:3000");
  if (!base) throw new Error("APP_URL n'est pas défini.");
  return `${base.replace(/\/+$/, "")}/reservation/${token}`;
}

const when = ({ date, time }: Reservation) =>
  `${formatDay(date).toLowerCase()} à ${formatTime(time)}`;

const people = (count: number) =>
  `${count} ${count > 1 ? "personnes" : "personne"}`;

const SIGNATURE = [
  restaurant.name,
  `${restaurant.street}, ${restaurant.city}`,
  restaurant.phone,
];

// Nothing typed freely (name, note) goes in: anyone can have this e-mail sent
// to any address, under the restaurant's name.
const body = (lines: string[]) =>
  ["Bonjour,", "", ...lines, "", ...SIGNATURE].join("\n");

export function createMailer({
  env,
  createTransport = smtpTransport,
  log = console.info,
  logError = console.error,
}: Dependencies): Mailer {
  /** Never throws: a reservation holds even when its e-mail does not leave. */
  async function send(
    reservation: Reservation,
    write: () => { subject: string; text: string },
  ): Promise<boolean> {
    if (!reservation.email) return false;
    try {
      const message: Message = {
        from: env.MAIL_FROM || DEFAULT_FROM,
        // As an object, the address is not parsed into several recipients.
        to: { name: "", address: reservation.email },
        ...write(),
      };
      if (!env.SMTP_HOST) {
        log(
          `E-mail non envoyé (SMTP_HOST absent)\nÀ : ${reservation.email}\nObjet : ${message.subject}\n\n${message.text}`,
        );
        return false;
      }
      let timer: ReturnType<typeof setTimeout> | undefined;
      await Promise.race([
        createTransport(env).sendMail(message),
        new Promise((_, reject) => {
          timer = setTimeout(
            () => reject(new Error("Délai dépassé.")),
            SEND_TIMEOUT_MS,
          );
        }),
      ]).finally(() => clearTimeout(timer));
      return true;
    } catch (error) {
      // Neither the address nor the cancellation link goes to the log.
      const reason = (error as { code?: string }).code ?? "erreur";
      logError(
        `Échec de l'e-mail de la réservation ${reservation.id} (${reason}).`,
      );
      return false;
    }
  }

  return {
    sendConfirmation: (reservation, token) =>
      send(reservation, () => ({
        subject: `[${restaurant.name}] Votre table du ${when(reservation)}`,
        text: body([
          `Votre table pour ${people(reservation.partySize)} est réservée le ${when(reservation)}.`,
          "",
          "Pour voir ou annuler votre réservation :",
          cancelLink(env, token),
        ]),
      })),
    sendCancellation: (reservation) =>
      send(reservation, () => ({
        subject: `[${restaurant.name}] Votre réservation est annulée`,
        text: body([
          `Votre réservation du ${when(reservation)} pour ${people(reservation.partySize)} est annulée.`,
        ]),
      })),
  };
}

export const mailer = createMailer({ env: process.env });
