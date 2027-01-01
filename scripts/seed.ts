// Resets the demo data. Every existing reservation is deleted.
import { today } from "../lib/dates.ts";
import { getPool } from "../lib/db.ts";
import { buildDemoReservations } from "../lib/demo-data.ts";
import { hashPassword } from "../lib/password.ts";
import { toE164 } from "../lib/phone.ts";
import { assertCanSeed } from "../lib/seed-guard.ts";

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "demo1234";
const DEFAULT_CAPACITY = 10;

assertCanSeed();

const passwordHash = await hashPassword(DEMO_PASSWORD);
const reservations = buildDemoReservations(today());

const pool = getPool();
const client = await pool.connect();
try {
  // All or nothing: a failure leaves the previous data in place.
  await client.query("BEGIN");
  await client.query(
    `INSERT INTO users (email, password_hash) VALUES ($1, $2)
     ON CONFLICT (email) DO NOTHING`,
    [DEMO_EMAIL, passwordHash],
  );
  await client.query("UPDATE slots SET capacity = $1", [DEFAULT_CAPACITY]);
  const deleted = await client.query("DELETE FROM reservations");
  for (const reservation of reservations) {
    const { rowCount } = await client.query(
      `INSERT INTO reservations
         (date, slot_id, party_size, name, email, phone, phone_e164, note,
          status)
       SELECT $1::date, id, $3::integer, $4::text, $5::text, $6::text,
         $7::text, $8::text, $9::text
       FROM slots WHERE time = $2`,
      [
        reservation.date,
        reservation.time,
        reservation.partySize,
        reservation.name,
        reservation.email,
        reservation.phone,
        toE164(reservation.phone),
        reservation.note,
        reservation.status,
      ],
    );
    if (rowCount !== 1) {
      throw new Error(`Créneau introuvable : ${reservation.time}`);
    }
  }
  await client.query("COMMIT");

  const days = [...new Set(reservations.map(({ date }) => date))];
  console.log(`Compte de démo : ${DEMO_EMAIL}`);
  console.log(`Créneaux : ${DEFAULT_CAPACITY} couverts chacun`);
  console.log(
    `Réservations : ${deleted.rowCount} effacées, ${reservations.length} créées (${days.join(" et ")})`,
  );
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
