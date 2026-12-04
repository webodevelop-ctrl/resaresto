import { failure, readJson } from "@/lib/http";
import type { Mailer } from "@/lib/mailer";
import type { GetStaffSession } from "@/lib/session";
import { isDate } from "./dates";
import type { ReservationsRepository } from "./repository";
import { isStatus, transitionError } from "./status";
import { createCancelToken, hashCancelToken } from "./token";
import { validateReservation } from "./validation";

type Dependencies = {
  repository: ReservationsRepository;
  getSession: GetStaffSession;
  mailer: Pick<Mailer, "sendConfirmation">;
  today: () => string;
};

const unauthorized = () => failure(401, "Connexion requise.");
const notFound = () => failure(404, "Réservation introuvable.");
const noStore = { "Cache-Control": "no-store" };

export function createReservationsHandlers({
  repository,
  getSession,
  mailer,
  today,
}: Dependencies) {
  return {
    async GET(request: Request): Promise<Response> {
      if (!(await getSession(request))) return unauthorized();

      const date = new URL(request.url).searchParams.get("date");
      if (!isDate(date)) return failure(400, "Date invalide.");

      return Response.json(
        { reservations: await repository.listByDate(date) },
        { headers: noStore },
      );
    },

    /** Public: a signed-in request is a reservation taken by phone. */
    async POST(request: Request): Promise<Response> {
      const source = (await getSession(request)) ? "phone" : "online";
      const result = validateReservation(
        await readJson(request),
        source,
        today(),
      );
      if (!result.ok) return failure(400, result.error);

      // No address, no link: the reservation is cancelled by phone.
      const token = result.value.email ? createCancelToken() : null;
      const reservation = await repository.create(
        result.value,
        token && hashCancelToken(token),
      );
      if (!reservation) return failure(400, "Créneau invalide.");
      if (reservation === "full") {
        return failure(
          409,
          "Ce créneau n'a plus assez de places. Choisissez-en un autre.",
        );
      }

      // After the commit: a failed e-mail leaves the reservation in place.
      const emailSent = token
        ? await mailer.sendConfirmation(reservation, token)
        : false;

      return Response.json(
        { reservation, emailSent },
        { status: 201, headers: noStore },
      );
    },

    async PATCH(request: Request, rawId: string): Promise<Response> {
      if (!(await getSession(request))) return unauthorized();

      const id = /^[1-9]\d{0,9}$/.test(rawId) ? Number(rawId) : 0;
      if (!id || id > 2_147_483_647) {
        return failure(400, "Identifiant invalide.");
      }
      const body = (await readJson(request)) as { status?: unknown } | null;
      const status = body?.status;
      if (!isStatus(status)) return failure(400, "Statut invalide.");

      const current = await repository.find(id);
      if (!current) return notFound();
      const error = transitionError(
        current.status,
        status,
        current.date,
        today(),
      );
      if (error) return failure(409, error);

      const reservation = await repository.updateStatus(
        id,
        current.status,
        status,
      );
      if (!reservation) {
        return failure(409, "La réservation vient d'être modifiée.");
      }
      return Response.json({ reservation }, { headers: noStore });
    },
  };
}
