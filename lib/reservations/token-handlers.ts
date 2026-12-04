// Public: whoever holds the token of the e-mail may read and cancel.
import { failure } from "@/lib/http";
import type { Mailer } from "@/lib/mailer";
import type { Reservation, ReservationsRepository } from "./repository";
import { hashCancelToken, isCancelToken } from "./token";

type Dependencies = {
  repository: ReservationsRepository;
  mailer: Pick<Mailer, "sendCancellation">;
  today: () => string;
};

const notFound = () => failure(404, "Réservation introuvable.");
const noStore = { "Cache-Control": "no-store" };

/** Until the day of the reservation included, while still confirmed. */
function cancelError({ status, date }: Reservation, today: string) {
  if (status === "cancelled") return "Cette réservation est déjà annulée.";
  if (status !== "confirmed" || date < today) {
    return "Cette réservation ne peut plus être annulée en ligne.";
  }
  return null;
}

export function createTokenHandlers({
  repository,
  mailer,
  today,
}: Dependencies) {
  const find = async (token: string) =>
    isCancelToken(token)
      ? repository.findByTokenHash(hashCancelToken(token))
      : null;

  // Neither the id nor the source concerns the client.
  const view = (reservation: Reservation) => {
    const { date, time, partySize, name, email, phone, status } = reservation;
    // The staff's note is for the staff: the client only reads their own.
    const note = reservation.source === "online" ? reservation.note : null;
    return {
      reservation: {
        date,
        time,
        partySize,
        name,
        email,
        phone,
        note,
        status,
      },
      cancellable: !cancelError(reservation, today()),
    };
  };

  return {
    async GET(token: string): Promise<Response> {
      const reservation = await find(token);
      if (!reservation) return notFound();
      return Response.json(view(reservation), { headers: noStore });
    },

    async DELETE(token: string): Promise<Response> {
      const current = await find(token);
      if (!current) return notFound();
      const error = cancelError(current, today());
      if (error) return failure(409, error);

      const cancelled = await repository.updateStatus(
        current.id,
        "confirmed",
        "cancelled",
      );
      if (!cancelled) {
        return failure(409, "La réservation vient d'être modifiée.");
      }
      const emailSent = await mailer.sendCancellation(cancelled);
      return Response.json(
        { ...view(cancelled), emailSent },
        { headers: noStore },
      );
    },
  };
}
