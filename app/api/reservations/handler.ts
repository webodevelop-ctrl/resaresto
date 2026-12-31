import type { NextRequest } from "next/server";
import { withSession } from "@/lib/auth";
import { createCancelToken, hashCancelToken } from "@/lib/cancel-token";
import { PUBLIC_UPCOMING_MAX, RESTAURANT_PHONE } from "@/lib/booking";
import { isDay } from "@/lib/dates";
import type { sendCancellation, sendConfirmation } from "@/lib/mailer";
import { getClientIp, type RateLimiter } from "@/lib/rate-limit";
import type {
  insertReservation,
  listReservations,
  updateReservationStatus,
} from "@/lib/reservations";
import { readSessionToken, SESSION_COOKIE } from "@/lib/session";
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

function invalid(fields: FieldErrors): Response {
  return Response.json({ error: "Saisie invalide.", fields }, { status: 400 });
}

function slotFull(seatsLeft: number): Response {
  const error =
    seatsLeft === 0
      ? "Ce créneau est complet. Choisissez-en un autre."
      : `Il ne reste que ${seatsLeft} ${seatsLeft === 1 ? "place" : "places"} sur ce créneau.`;
  return Response.json({ error, fields: { time: error } }, { status: 409 });
}

function tooManyUpcoming(): Response {
  const error = `Cette adresse a déjà ${PUBLIC_UPCOMING_MAX} réservations à venir. Pour une autre table, appelez-nous au ${RESTAURANT_PHONE}.`;
  return Response.json({ error, fields: { email: error } }, { status: 409 });
}

/** Public. A valid session only widens what is accepted, without limits. */
export function createPostHandler({
  insertReservation,
  limiter,
  sendConfirmation,
}: PostDependencies) {
  return async function POST(request: NextRequest): Promise<Response> {
    const session = readSessionToken(
      request.cookies.get(SESSION_COOKIE)?.value,
    );
    // Invalid JSON is handled like an empty body.
    const body: unknown = await request.json().catch(() => null);
    const result = validateReservation(body, { isTeam: session !== null });
    if (!result.ok) return invalid(result.errors);

    // Taken before booking, so that simultaneous requests cannot all pass, and
    // given back when nothing is booked: a full slot costs the customer nothing.
    const ip = session ? null : getClientIp(request);
    if (ip && !limiter.take(ip)) {
      return Response.json(
        {
          error: `Trop de réservations depuis votre connexion. Réessayez plus tard ou appelez-nous au ${RESTAURANT_PHONE}.`,
        },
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
      if (!reservation) return invalid({ time: "Ce créneau n'existe pas." });
      if ("seatsLeft" in reservation) return slotFull(reservation.seatsLeft);
      if ("tooManyUpcoming" in reservation) return tooManyUpcoming();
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
