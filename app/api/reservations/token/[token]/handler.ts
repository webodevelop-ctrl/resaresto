import { RESTAURANT_PHONE } from "@/lib/booking";
import { hashCancelToken, isCancelToken } from "@/lib/cancel-token";
import type { sendCancellation } from "@/lib/mailer";
import {
  isCancellable,
  type cancelReservationByToken,
  type findReservationByToken,
  type Reservation,
} from "@/lib/reservations";

type TokenContext = { params: Promise<{ token: string }> };
type GetDependencies = {
  findReservationByToken: typeof findReservationByToken;
};
type DeleteDependencies = {
  cancelReservationByToken: typeof cancelReservationByToken;
  /** Must not delay the answer, nor fail. */
  sendCancellation: (...args: Parameters<typeof sendCancellation>) => void;
};

/** What the link shows. The contact details stay out: a link can be shared. */
export type LinkedReservation = Pick<
  Reservation,
  "date" | "time" | "partySize" | "name" | "note" | "status"
> & { cancellable: boolean };

function toLinked(reservation: Reservation): LinkedReservation {
  const { date, time, partySize, name, note, status } = reservation;
  return {
    date,
    time,
    partySize,
    name,
    note,
    status,
    cancellable: isCancellable(reservation),
  };
}

function notFound(): Response {
  return Response.json(
    {
      error: `Ce lien ne correspond à aucune réservation. Vérifiez qu'il est complet, ou appelez-nous au ${RESTAURANT_PHONE}.`,
    },
    { status: 404 },
  );
}

/** Reading never cancels: mail scanners open links. */
export function createGetHandler({ findReservationByToken }: GetDependencies) {
  return async function GET(
    _request: Request,
    { params }: TokenContext,
  ): Promise<Response> {
    const { token } = await params;
    if (!isCancelToken(token)) return notFound();
    const reservation = await findReservationByToken(hashCancelToken(token));
    return reservation ? Response.json(toLinked(reservation)) : notFound();
  };
}

export function createDeleteHandler({
  cancelReservationByToken,
  sendCancellation,
}: DeleteDependencies) {
  return async function DELETE(
    _request: Request,
    { params }: TokenContext,
  ): Promise<Response> {
    const { token } = await params;
    if (!isCancelToken(token)) return notFound();
    const result = await cancelReservationByToken(hashCancelToken(token));
    if (result === "not_found") return notFound();
    if (result === "conflict") {
      return Response.json(
        {
          error: `Cette réservation ne peut plus être annulée en ligne. Appelez-nous au ${RESTAURANT_PHONE}.`,
        },
        { status: 409 },
      );
    }
    if (result.changed) sendCancellation(result.reservation);
    return Response.json(toLinked(result.reservation));
  };
}
