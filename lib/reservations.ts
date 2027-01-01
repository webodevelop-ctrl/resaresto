import type { PoolClient } from "pg";
import { getSeatsLeft } from "./booking-rule";
import { today } from "./dates";
import { getPool } from "./db";
import { toE164 } from "./phone";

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
  /** The language the customer booked in. Missing in a reservation built by hand. */
  language?: "fr" | "en";
};

// The statuses from which each one can be reached. A cancellation is final:
// its seats may have been given to someone else.
const ALLOWED_FROM: Record<ReservationStatus, ReservationStatus[]> = {
  booked: ["booked", "arrived", "no_show"],
  arrived: ["booked", "arrived", "no_show"],
  no_show: ["booked", "arrived", "no_show"],
  cancelled: ["booked", "cancelled"],
};

// Nobody has arrived, or failed to, before the day of the reservation.
const NOT_BEFORE_THE_DAY: ReservationStatus[] = ["arrived", "no_show"];

// "r" is the reservation and "s" its slot.
const COLUMNS = `r.id, r.date, s.time, r.party_size AS "partySize", r.name,
  r.email, r.phone, r.note, r.status, r.created_at AS "createdAt",
  r.language`;

/** The slot cannot take the party: it has only this many seats left. */
export type SlotFull = { seatsLeft: number };

/** This email already has as many upcoming reservations as allowed. */
export type TooManyUpcoming = { tooManyUpcoming: true };

/**
 * Returns null when no slot has this time. Never exceeds the capacity, nor
 * `maxUpcoming` reservations to come for the email, when it is given.
 */
export async function insertReservation(
  input: NewReservation,
  cancelTokenHash: string | null = null,
  maxUpcoming: number | null = null,
): Promise<Reservation | SlotFull | TooManyUpcoming | null> {
  const client = await getPool().connect();
  let failure: Error | undefined;
  try {
    await client.query("BEGIN");
    const isRefused =
      input.email !== null &&
      maxUpcoming !== null &&
      (await countUpcoming(client, input.email)) >= maxUpcoming;
    const result = isRefused
      ? ({ tooManyUpcoming: true } as const)
      : await insertIfSeatsLeft(client, input, cancelTokenHash);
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

/** Runs inside a transaction, which holds the email until it ends. */
async function countUpcoming(
  client: PoolClient,
  email: string,
): Promise<number> {
  // Simultaneous requests for an email wait for each other, on any slot. Always
  // locked before the slot: the same order everywhere, so no deadlock.
  await client.query(
    "SELECT pg_advisory_xact_lock(hashtext('resaresto:email'), hashtext($1))",
    [email],
  );
  const { rows } = await client.query<{ count: number }>(
    `SELECT count(*)::integer AS count FROM reservations
     WHERE email = $1 AND status = 'booked' AND date >= $2`,
    [email, today()],
  );
  return rows[0].count;
}

/** Runs inside a transaction, which holds the slot until it ends. */
async function insertIfSeatsLeft(
  client: PoolClient,
  input: NewReservation,
  cancelTokenHash: string | null,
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
         (date, slot_id, party_size, name, email, phone, phone_e164,
          note, cancel_token_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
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
      toE164(input.phone),
      input.note,
      cancelTokenHash,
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

/** `changed` is false when the reservation already had this status. */
export type StatusUpdate = { reservation: Reservation; changed: boolean };

export async function updateReservationStatus(
  id: number,
  status: ReservationStatus,
): Promise<StatusUpdate | "not_found" | "conflict" | "too_early"> {
  const lastDay = NOT_BEFORE_THE_DAY.includes(status) ? today() : null;
  // One statement checks and writes, so concurrent changes cannot interleave.
  const { rows } = await getPool().query<Reservation & { changed: boolean }>(
    `WITH previous AS (
       SELECT id, status FROM reservations WHERE id = $1 FOR UPDATE
     )
     UPDATE reservations r SET status = $2
     FROM slots s, previous p
     WHERE r.id = p.id AND s.id = r.slot_id AND p.status = ANY ($3::text[])
       AND ($4::date IS NULL OR r.date <= $4::date)
     RETURNING ${COLUMNS}, p.status <> $2 AS changed`,
    [id, status, ALLOWED_FROM[status], lastDay],
  );
  if (rows[0]) {
    const { changed, ...reservation } = rows[0];
    return { reservation, changed };
  }

  const { rows: existing } = await getPool().query<
    Pick<Reservation, "status" | "date">
  >("SELECT status, date FROM reservations WHERE id = $1", [id]);
  if (!existing[0]) return "not_found";
  const isTooEarly =
    lastDay !== null &&
    existing[0].status !== "cancelled" &&
    existing[0].date > lastDay;
  return isTooEarly ? "too_early" : "conflict";
}

/** Finds the reservation of a cancellation link. */
export async function findReservationByToken(
  tokenHash: string,
): Promise<Reservation | null> {
  const { rows } = await getPool().query<Reservation>(
    `SELECT ${COLUMNS}
     FROM reservations r JOIN slots s ON s.id = r.slot_id
     WHERE r.cancel_token_hash = $1`,
    [tokenHash],
  );
  return rows[0] ?? null;
}

/** By its link, a customer can cancel until the day itself, included. */
export function isCancellable(
  { status, date }: Pick<Reservation, "status" | "date">,
  day = today(),
): boolean {
  return status === "booked" && date >= day;
}

/** Cancelling twice is not a conflict: the second time changes nothing. */
export async function cancelReservationByToken(
  tokenHash: string,
): Promise<StatusUpdate | "not_found" | "conflict"> {
  // The same rule as isCancellable, checked and written in one statement.
  const { rows } = await getPool().query<Reservation>(
    `UPDATE reservations r SET status = 'cancelled'
     FROM slots s
     WHERE r.cancel_token_hash = $1 AND s.id = r.slot_id
       AND r.status = 'booked' AND r.date >= $2
     RETURNING ${COLUMNS}`,
    [tokenHash, today()],
  );
  if (rows[0]) return { reservation: rows[0], changed: true };

  const reservation = await findReservationByToken(tokenHash);
  if (!reservation) return "not_found";
  return reservation.status === "cancelled"
    ? { reservation, changed: false }
    : "conflict";
}
