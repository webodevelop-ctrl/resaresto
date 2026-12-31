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

/** Returns null when no slot has this time. Does not check the capacity. */
export async function insertReservation(
  input: NewReservation,
): Promise<Reservation | null> {
  const { rows } = await getPool().query<Reservation>(
    `WITH r AS (
       INSERT INTO reservations
         (date, slot_id, party_size, name, email, phone, note)
       SELECT $1::date, id, $3::integer, $4::text, $5::text, $6::text, $7::text
       FROM slots WHERE time = $2
       RETURNING *
     )
     SELECT ${COLUMNS} FROM r JOIN slots s ON s.id = r.slot_id`,
    [
      input.date,
      input.time,
      input.partySize,
      input.name,
      input.email,
      input.phone,
      input.note,
    ],
  );
  return rows[0] ?? null;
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
