import type { NextRequest } from "next/server";
import { withSession } from "@/lib/auth";
import { createCancelToken, hashCancelToken } from "@/lib/cancel-token";
import { PUBLIC_UPCOMING_MAX } from "@/lib/booking";
import { isDay } from "@/lib/dates";
import { readLang, type Lang } from "@/lib/i18n";
import type { sendCancellation, sendConfirmation } from "@/lib/mailer";
import { getClientIp, type RateLimiter } from "@/lib/rate-limit";
import type {
  insertReservation,
  listReservations,
  updateReservationStatus,
} from "@/lib/reservations";
import { readSessionToken, SESSION_COOKIE } from "@/lib/session";
import { API_TEXTS } from "@/lib/texts/api";
import {
  parseReservationId,
  parseStatus,
  validateReservation,
  type FieldErrors,
} from "./validation";

type PostDependencies = {
  insertReservation: typeof insertReservation;
  /** The public reservations of each IP address. */
  limiter: RateLimiter;
  /** Must not delay the answer, nor fail. */
  sendConfirmation: (...args: Parameters<typeof sendConfirmation>) => void;
};
type GetDependencies = { listReservations: typeof listReservations };
type PatchDependencies = {
  updateReservationStatus: typeof updateReservationStatus;
  /** Must not delay the answer, nor fail. */
  sendCancellation: (...args: Parameters<typeof sendCancellation>) => void;
};
type ReservationContext = { params: Promise<{ id: string }> };

function invalid(fields: FieldErrors, lang: Lang): Response {
  return Response.json(
    { error: API_TEXTS[lang].invalid, fields },
    { status: 400 },
  );
}

function slotFull(seatsLeft: number, lang: Lang): Response {
  const texts = API_TEXTS[lang];
  const error = seatsLeft === 0 ? texts.slotFull : texts.seatsLeft(seatsLeft);
  return Response.json({ error, fields: { time: error } }, { status: 409 });
}

function tooManyUpcoming(lang: Lang): Response {
  const error = API_TEXTS[lang].tooManyUpcoming;
  return Response.json({ error, fields: { email: error } }, { status: 409 });
}

/** Public. A valid session only widens what is accepted, without limits. */
export function createPostHandler({
  insertReservation,
  limiter,
  sendConfirmation,
}: PostDependencies) {
  return async function POST(request: NextRequest): Promise<Response> {
    const lang = readLang(request);
    const session = readSessionToken(
      request.cookies.get(SESSION_COOKIE)?.value,
    );
    // Invalid JSON is handled like an empty body.
    const body: unknown = await request.json().catch(() => null);
    const result = validateReservation(body, {
      isTeam: session !== null,
      lang,
    });
    if (!result.ok) return invalid(result.errors, lang);

    // Taken before booking, so that simultaneous requests cannot all pass, and
    // given back when nothing is booked: a full slot costs the customer nothing.
    const ip = session ? null : getClientIp(request);
    if (ip && !limiter.take(ip)) {
      return Response.json(
        { error: API_TEXTS[lang].tooManyRequests },
        { status: 429 },
      );
    }

    let isBooked = false;
    try {
      // The link only travels by email: the answer never carries the token.
      const token = result.data.email ? createCancelToken() : null;
      const reservation = await insertReservation(
        result.data,
        token && hashCancelToken(token),
        session ? null : PUBLIC_UPCOMING_MAX,
      );
      if (!reservation) {
        return invalid({ time: API_TEXTS[lang].timeUnknown }, lang);
      }
      if ("seatsLeft" in reservation) {
        return slotFull(reservation.seatsLeft, lang);
      }
      if ("tooManyUpcoming" in reservation) return tooManyUpcoming(lang);
      isBooked = true;
      if (token) sendConfirmation(reservation, token);
      return Response.json(reservation, { status: 201 });
    } finally {
      if (ip && !isBooked) limiter.release(ip);
    }
  };
}

export function createGetHandler({ listReservations }: GetDependencies) {
  return withSession(async (request) => {
    const date = request.nextUrl.searchParams.get("date");
    if (!isDay(date)) {
      return Response.json(
        { error: "Indiquez une date au format AAAA-MM-JJ." },
        { status: 400 },
      );
    }
    return Response.json(await listReservations(date));
  });
}

export function createPatchHandler({
  updateReservationStatus,
  sendCancellation,
}: PatchDependencies) {
  return withSession(
    async (request, _session, { params }: ReservationContext) => {
      const id = parseReservationId((await params).id);
      if (id === null) {
        return Response.json(
          { error: "Identifiant de réservation invalide." },
          { status: 400 },
        );
      }
      const status = parseStatus(await request.json().catch(() => null));
      if (status === null) {
        return Response.json({ error: "Statut invalide." }, { status: 400 });
      }

      const result = await updateReservationStatus(id, status);
      if (result === "not_found") {
        return Response.json(
          { error: "Réservation introuvable." },
          { status: 404 },
        );
      }
      if (result === "too_early") {
        return Response.json(
          {
            error:
              "Un client ne peut être marqué arrivé ou absent qu'à partir du jour de sa réservation.",
          },
          { status: 409 },
        );
      }
      if (result === "conflict") {
        return Response.json(
          {
            error:
              status === "cancelled"
                ? "Un client arrivé ou absent ne peut pas être annulé."
                : "Cette réservation est annulée.",
          },
          { status: 409 },
        );
      }
      if (status === "cancelled" && result.changed) {
        sendCancellation(result.reservation);
      }
      return Response.json(result.reservation);
    },
  );
}
