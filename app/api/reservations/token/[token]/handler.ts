import { hashCancelToken, isCancelToken } from "@/lib/cancel-token";
import { readLang } from "@/lib/i18n";
import type { sendCancellation } from "@/lib/mailer";
import {
  isCancellable,
  type cancelReservationByToken,
  type findReservationByToken,
  type Reservation,
} from "@/lib/reservations";
import { API_TEXTS } from "@/lib/texts/api";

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

function notFound(request: Request): Response {
  return Response.json(
    { error: API_TEXTS[readLang(request)].linkUnknown },
    { status: 404 },
  );
}

/** Reading never cancels: mail scanners open links. */
export function createGetHandler({ findReservationByToken }: GetDependencies) {
  return async function GET(
    request: Request,
    { params }: TokenContext,
  ): Promise<Response> {
    const { token } = await params;
    if (!isCancelToken(token)) return notFound(request);
    const reservation = await findReservationByToken(hashCancelToken(token));
    return reservation
      ? Response.json(toLinked(reservation))
      : notFound(request);
  };
}

export function createDeleteHandler({
  cancelReservationByToken,
  sendCancellation,
}: DeleteDependencies) {
  return async function DELETE(
    request: Request,
    { params }: TokenContext,
  ): Promise<Response> {
    const { token } = await params;
    if (!isCancelToken(token)) return notFound(request);
    const result = await cancelReservationByToken(hashCancelToken(token));
    if (result === "not_found") return notFound(request);
    if (result === "conflict") {
      return Response.json(
        { error: API_TEXTS[readLang(request)].notCancellable },
        { status: 409 },
      );
    }
    if (result.changed) sendCancellation(result.reservation);
    return Response.json(toLinked(result.reservation));
  };
}
