import type { NextRequest } from "next/server";
import { withSession } from "@/lib/auth";
import { isDay } from "@/lib/dates";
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

type PostDependencies = { insertReservation: typeof insertReservation };
type GetDependencies = { listReservations: typeof listReservations };
type PatchDependencies = {
  updateReservationStatus: typeof updateReservationStatus;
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

/** Public. A valid session only widens what is accepted. */
export function createPostHandler({ insertReservation }: PostDependencies) {
  return async function POST(request: NextRequest): Promise<Response> {
    const session = readSessionToken(
      request.cookies.get(SESSION_COOKIE)?.value,
    );
    // Invalid JSON is handled like an empty body.
    const body: unknown = await request.json().catch(() => null);
    const result = validateReservation(body, { isTeam: session !== null });
    if (!result.ok) return invalid(result.errors);

    const reservation = await insertReservation(result.data);
    if (!reservation) return invalid({ time: "Ce créneau n'existe pas." });
    if ("seatsLeft" in reservation) return slotFull(reservation.seatsLeft);
    return Response.json(reservation, { status: 201 });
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
      return Response.json(result);
    },
  );
}
