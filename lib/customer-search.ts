import { getPool } from "./db";
import type { Reservation } from "./reservations";

export const SEARCH_LIMIT = 50;

/** One reservation of a customer, with what the team needs to recognize them. */
export type CustomerMatch = Pick<
  Reservation,
  "id" | "date" | "time" | "partySize" | "name" | "phone" | "status"
>;

export type CustomerSearch = {
  /** Every reservation under this name, not only the ones listed. */
  total: number;
  /** The most recent ones first, SEARCH_LIMIT at most. */
  matches: CustomerMatch[];
};

/** In a LIKE pattern, "%" and "_" are wildcards unless escaped. */
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, "\\$&");
}

/** The reservations whose name contains the text, whatever the case. */
export async function searchCustomers(text: string): Promise<CustomerSearch> {
  const { rows } = await getPool().query<CustomerMatch & { total: number }>(
    `SELECT r.id, r.date, s.time, r.party_size AS "partySize", r.name,
       r.phone, r.status, count(*) OVER ()::integer AS total
     FROM reservations r JOIN slots s ON s.id = r.slot_id
     WHERE r.name ILIKE '%' || $1 || '%'
     ORDER BY r.date DESC, s.time DESC
     LIMIT $2`,
    [escapeLike(text), SEARCH_LIMIT],
  );
  return {
    total: rows[0]?.total ?? 0,
    matches: rows.map(({ id, date, time, partySize, name, phone, status }) => ({
      id,
      date,
      time,
      partySize,
      name,
      phone,
      status,
    })),
  };
}
