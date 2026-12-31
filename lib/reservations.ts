import type { PoolClient } from "pg";
import { getSeatsLeft } from "./booking-rule";
import { getPool } from "./db";

export const RESERVATION_STATUSES = [
  "booked",
  "arrived",
  "no_show",
  "cancelled",
] as const;

export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export type NewReservation = {
  date: string;
  time: string;
  partySize: number;
  name: string;
  email: string | null;
  phone: string;
  note: string | null;
};

export type Reservation = NewReservation & {
  id: number;
  status: ReservationStatus;
  createdAt: Date;
};

// The statuses from which each one can be reached. A cancellation is final:
// its seats may have been given to someone else.
const ALLOWED_FROM: Record<ReservationStatus, ReservationStatus[]> = {
  booked: ["booked", "arrived", "no_show"],
  arrived: ["booked", "arrived", "no_show"],
  no_show: ["booked", "arrived", "no_show"],
  cancelled: ["booked", "cancelled"],
};

// "r" is the reservation and "s" its slot.
const COLUMNS = `r.id, r.date, s.time, r.party_size AS "partySize", r.name,
  r.email, r.phone, r.note, r.status, r.created_at AS "createdAt"`;

/** The slot cannot take the party: it has only this many seats left. */
export type SlotFull = { seatsLeft: number };

/** Returns null when no slot has this time. Never exceeds the capacity. */
export async function insertReservation(
  input: NewReservation,
): Promise<Reservation | SlotFull | null> {
  const client = await getPool().connect();
  let failure: Error | undefined;
  try {
    await client.query("BEGIN");
    const result = await insertIfSeatsLeft(client, input);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    // A connection that cannot roll back is dropped, not returned to the pool.
    await client.query("ROLLBACK").catch((rollbackError: Error) => {
      failure = rollbackError;
    });
    throw error;
  } finally {
    client.release(failure);
  }
}

/** Runs inside a transaction, which holds the slot until it ends. */
async function insertIfSeatsLeft(
  client: PoolClient,
  input: NewReservation,
): Promise<Reservation | SlotFull | null> {
  // The lock makes simultaneous requests for a slot wait for each other. The
  // seats are read in a later statement, to see what the previous one saved.
  const slots = await client.query<{ id: number; capacity: number }>(
    "SELECT id, capacity FROM slots WHERE time = $1 FOR UPDATE",
    [input.time],
  );
  const slot = slots.rows[0];
  if (!slot) return null;

  const existing = await client.query<
    Pick<Reservation, "partySize" | "status">
  >(
    `SELECT party_size AS "partySize", status FROM reservations
     WHERE date = $1 AND slot_id = $2`,
    [input.date, slot.id],
  );
  const seatsLeft = getSeatsLeft(slot.capacity, existing.rows);
  if (input.partySize > seatsLeft) return { seatsLeft };

  const { rows } = await client.query<Reservation>(
    `WITH r AS (
       INSERT INTO reservations
         (date, slot_id, party_size, name, email, phone, note)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *
     )
     SELECT ${COLUMNS} FROM r JOIN slots s ON s.id = r.slot_id`,
    [
      input.date,
      slot.id,
      input.partySize,
      input.name,
      input.email,
      input.phone,
      input.note,
    ],
  );
  return rows[0];
}

export async function listReservations(date: string): Promise<Reservation[]> {
  const { rows } = await getPool().query<Reservation>(
    `SELECT ${COLUMNS}
     FROM reservations r JOIN slots s ON s.id = r.slot_id
     WHERE r.date = $1
     ORDER BY s.time, r.id`,
    [date],
  );
  return rows;
}

export async function updateReservationStatus(
  id: number,
  status: ReservationStatus,
): Promise<Reservation | "not_found" | "conflict"> {
  // One statement checks and writes, so concurrent changes cannot interleave.
  const { rows } = await getPool().query<Reservation>(
    `UPDATE reservations r SET status = $2
     FROM slots s
     WHERE r.id = $1 AND s.id = r.slot_id AND r.status = ANY ($3::text[])
     RETURNING ${COLUMNS}`,
    [id, status, ALLOWED_FROM[status]],
  );
  if (rows[0]) return rows[0];

  const existing = await getPool().query(
    "SELECT 1 FROM reservations WHERE id = $1",
    [id],
  );
  return existing.rows.length > 0 ? "conflict" : "not_found";
}
