import { canBook } from "@/lib/booking-rule";
import { failure } from "@/lib/http";
import { bookingDateError, isDate } from "@/lib/reservations/dates";
import { ONLINE_PARTY_MAX } from "@/lib/reservations/validation";
import type { AvailabilityRepository } from "./repository";

type Dependencies = {
  repository: AvailabilityRepository;
  today: () => string;
};

export function createAvailabilityHandlers({
  repository,
  today,
}: Dependencies) {
  return {
    /** Public. Says whether each slot can take the party, not who booked. */
    async GET(request: Request): Promise<Response> {
      const params = new URL(request.url).searchParams;

      const date = params.get("date");
      if (!isDate(date)) return failure(400, "Date invalide.");
      const dateError = bookingDateError(date, today());
      if (dateError) return failure(400, dateError);

      const rawSize = params.get("partySize") ?? "";
      const partySize = /^[1-9]\d*$/.test(rawSize) ? Number(rawSize) : 0;
      if (!partySize) return failure(400, "Nombre de personnes invalide.");
      if (partySize > ONLINE_PARTY_MAX) {
        return failure(
          400,
          `Au-delà de ${ONLINE_PARTY_MAX} personnes, appelez le 01 99 00 12 34.`,
        );
      }

      const slots = (await repository.listByDate(date)).map((slot) => ({
        time: slot.time,
        available: canBook(partySize, slot.capacity, slot.reservations),
      }));

      return Response.json(
        { slots },
        { headers: { "Cache-Control": "no-store" } },
      );
    },
  };
}
