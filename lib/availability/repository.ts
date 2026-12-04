import type { Pool } from "pg";
import type { BookedParty } from "@/lib/booking-rule";
import { isoWeekday } from "@/lib/reservations/dates";

export type SlotBookings = {
  time: string;
  capacity: number;
  reservations: BookedParty[];
};

export type AvailabilityRepository = {
  /** The slots of that weekday, each with its reservations of that date. */
  listByDate: (date: string) => Promise<SlotBookings[]>;
};

export function createAvailabilityRepository(
  db: Pick<Pool, "query">,
): AvailabilityRepository {
  return {
    async listByDate(date) {
      const { rows } = await db.query<SlotBookings>(
        `SELECT to_char(s.time, 'HH24:MI') AS time, s.capacity,
           coalesce(
             json_agg(
               json_build_object('partySize', r.party_size, 'status', r.status)
             ) FILTER (WHERE r.id IS NOT NULL),
             '[]'
           ) AS reservations
         FROM slots s
         LEFT JOIN reservations r ON r.slot_id = s.id AND r.date = $2
         WHERE s.weekday = $1
         GROUP BY s.id
         ORDER BY s.time`,
        [isoWeekday(date), date],
      );
      return rows;
    },
  };
}
