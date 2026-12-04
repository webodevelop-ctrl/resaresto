import type { Pool } from "pg";
import { isoWeekday } from "./dates";
import type { Status } from "./status";
import type { NewReservation } from "./validation";

export type Reservation = NewReservation & { id: number; status: Status };

export type ReservationsRepository = {
  listByDate: (date: string) => Promise<Reservation[]>;
  find: (id: number) => Promise<Reservation | null>;
  /** Null when the week has no slot at that day and time. */
  create: (input: NewReservation) => Promise<Reservation | null>;
  /** Null when the status is no longer `from`. */
  updateStatus: (
    id: number,
    from: Status,
    to: Status,
  ) => Promise<Reservation | null>;
};

const SELECT = `SELECT r.id, r.date, to_char(s.time, 'HH24:MI') AS time,
  r.party_size AS "partySize", r.name, r.email, r.phone, r.note, r.status,
  r.source`;
const JOIN = "JOIN slots s ON s.id = r.slot_id";

export function createReservationsRepository(
  db: Pick<Pool, "query">,
): ReservationsRepository {
  const rows = async (sql: string, values: unknown[]) =>
    (await db.query<Reservation>(sql, values)).rows;

  return {
    listByDate: (date) =>
      rows(
        `${SELECT} FROM reservations r ${JOIN}
         WHERE r.date = $1 ORDER BY s.time, r.name, r.id`,
        [date],
      ),

    async find(id) {
      const [row] = await rows(
        `${SELECT} FROM reservations r ${JOIN} WHERE r.id = $1`,
        [id],
      );
      return row ?? null;
    },

    // TODO: refuse a reservation that exceeds the slot's capacity (SPEC.md §4).
    async create(input) {
      const [row] = await rows(
        `WITH r AS (
           INSERT INTO reservations
             (slot_id, date, party_size, name, email, phone, note, source)
           SELECT id, $3::date, $4::int, $5::text, $6::text, $7::text,
             $8::text, $9::text
           FROM slots WHERE weekday = $1 AND time = $2::time
           RETURNING *
         )
         ${SELECT} FROM r ${JOIN}`,
        [
          isoWeekday(input.date),
          input.time,
          input.date,
          input.partySize,
          input.name,
          input.email,
          input.phone,
          input.note,
          input.source,
        ],
      );
      return row ?? null;
    },

    async updateStatus(id, from, to) {
      const [row] = await rows(
        `WITH r AS (
           UPDATE reservations SET status = $3, updated_at = now()
           WHERE id = $1 AND status = $2
           RETURNING *
         )
         ${SELECT} FROM r ${JOIN}`,
        [id, from, to],
      );
      return row ?? null;
    },
  };
}
