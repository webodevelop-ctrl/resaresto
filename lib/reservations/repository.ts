import type { Pool } from "pg";
import { type BookedParty, canBook } from "@/lib/booking-rule";
import { isoWeekday } from "./dates";
import type { Status } from "./status";
import { type NewReservation, ONLINE_UPCOMING_MAX } from "./validation";

export type Reservation = NewReservation & { id: number; status: Status };

export type ReservationsRepository = {
  listByDate: (date: string) => Promise<Reservation[]>;
  find: (id: number) => Promise<Reservation | null>;
  /**
   * "full" when the slot lacks seats on that date, null when the week has no
   * slot at that day and time. "email_limit" when an online reservation's
   * address already holds ONLINE_UPCOMING_MAX confirmed ones from `today`.
   */
  create: (
    input: NewReservation,
    cancelTokenHash: string | null,
    today: string,
  ) => Promise<Reservation | "full" | "email_limit" | null>;
  findByTokenHash: (hash: string) => Promise<Reservation | null>;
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
  db: Pick<Pool, "query" | "connect">,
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

    async findByTokenHash(hash) {
      const [row] = await rows(
        `${SELECT} FROM reservations r ${JOIN} WHERE r.cancel_token_hash = $1`,
        [hash],
      );
      return row ?? null;
    },

    async create(input, cancelTokenHash, today) {
      const client = await db.connect();
      try {
        await client.query("BEGIN");
        const limitedEmail = input.source === "online" ? input.email : null;
        // The slot lock below does not stop one address from booking several
        // slots at once: this one makes its requests wait for each other.
        if (limitedEmail) {
          await client.query(
            "SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",
            [limitedEmail],
          );
        }
        // The lock lasts until COMMIT: a simultaneous request for this slot
        // waits here, then counts the reservation inserted by this one.
        const {
          rows: [slot],
        } = await client.query<{ id: number; capacity: number }>(
          `SELECT id, capacity FROM slots
           WHERE weekday = $1 AND time = $2::time
           FOR UPDATE`,
          [isoWeekday(input.date), input.time],
        );
        let result: Reservation | "full" | "email_limit" | null = null;
        let upcoming = 0;
        if (slot && limitedEmail) {
          const {
            rows: [row],
          } = await client.query<{ count: number }>(
            `SELECT count(*)::int AS count FROM reservations
             WHERE email = $1 AND status = 'confirmed' AND date >= $2`,
            [limitedEmail, today],
          );
          upcoming = row.count;
        }
        if (upcoming >= ONLINE_UPCOMING_MAX) {
          result = "email_limit";
        } else if (slot) {
          const { rows: booked } = await client.query<BookedParty>(
            `SELECT party_size AS "partySize", status FROM reservations
             WHERE date = $1 AND slot_id = $2`,
            [input.date, slot.id],
          );
          if (!canBook(input.partySize, slot.capacity, booked)) {
            result = "full";
          } else {
            const {
              rows: [row],
            } = await client.query<Reservation>(
              `WITH r AS (
                 INSERT INTO reservations
                   (slot_id, date, party_size, name, email, phone, note, source,
                    cancel_token_hash)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                 RETURNING *
               )
               ${SELECT} FROM r ${JOIN}`,
              [
                slot.id,
                input.date,
                input.partySize,
                input.name,
                input.email,
                input.phone,
                input.note,
                input.source,
                cancelTokenHash,
              ],
            );
            result = row;
          }
        }
        await client.query("COMMIT");
        client.release();
        return result;
      } catch (error) {
        // A connection that cannot roll back must not return to the pool.
        const broken = await client.query("ROLLBACK").then(
          () => false,
          () => true,
        );
        client.release(broken);
        throw error;
      }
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
