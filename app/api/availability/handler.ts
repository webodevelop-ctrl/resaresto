import type { NextRequest } from "next/server";
import { getSeatsLeft } from "@/lib/booking-rule";
import { readLang } from "@/lib/i18n";
import type { listReservations } from "@/lib/reservations";
import type { listSlots } from "@/lib/slots";
import { getDateError } from "../reservations/validation";

type Dependencies = {
  listSlots: typeof listSlots;
  listReservations: typeof listReservations;
};

/** Public: answers with seat counts only, never with the reservations. */
export function createGetHandler({
  listSlots,
  listReservations,
}: Dependencies) {
  return async function GET(request: NextRequest): Promise<Response> {
    const date = request.nextUrl.searchParams.get("date") ?? "";
    // The same days as for booking: a closed day has no seats to offer.
    const error = getDateError(date, readLang(request));
    if (error) return Response.json({ error }, { status: 400 });

    const [slots, reservations] = await Promise.all([
      listSlots(),
      listReservations(date),
    ]);
    return Response.json(
      slots.map(({ time, capacity }) => ({
        time,
        remaining: getSeatsLeft(
          capacity,
          reservations.filter((reservation) => reservation.time === time),
        ),
      })),
    );
  };
}
