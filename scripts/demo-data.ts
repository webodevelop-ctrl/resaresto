import {
  addDays,
  bookingDateError,
  isoWeekday,
} from "../lib/reservations/dates.ts";
import type { Queryable } from "./migrations.ts";

export const DEMO_EMAIL = "demo@example.com";
export const DEMO_PASSWORD = "demo1234";
const DEMO_CAPACITY = 10;

type Status = "confirmed" | "cancelled" | "arrived" | "no_show";

export type DemoReservation = {
  date: string;
  time: string;
  partySize: number;
  name: string;
  email: string | null;
  phone: string;
  note: string | null;
  status: Status;
  source: "online" | "phone";
};

// day (0 or 1), time, party size, name, status, source, note
type Row = [0 | 1, string, number, string, Status, "online" | "phone", string?];

const ROWS: Row[] = [
  [0, "12:00", 2, "Camille Martin", "arrived", "online"],
  // 12:30 is full: 6 + 4.
  [0, "12:30", 6, "Julien Bernard", "confirmed", "phone", "Anniversaire"],
  [0, "12:30", 4, "Sarah Dubois", "confirmed", "online"],
  [0, "13:00", 2, "Thomas Petit", "no_show", "online"],
  // 6 covers at 20:00.
  [0, "20:00", 4, "Inès Moreau", "confirmed", "online", "Une chaise haute"],
  [0, "20:00", 2, "Marc Laurent", "confirmed", "phone"],
  [0, "21:00", 3, "Léa Simon", "cancelled", "online"],
  [1, "12:00", 2, "Hugo Michel", "confirmed", "online"],
  [1, "19:30", 4, "Nadia Lefèvre", "confirmed", "online"],
  [1, "20:30", 5, "Paul Roux", "confirmed", "phone"],
];

/** The next two opening days, today included. */
export function openingDays(today: string): [string, string] {
  const days: string[] = [];
  for (let date = today; days.length < 2; date = addDays(date, 1)) {
    if (!bookingDateError(date, today)) days.push(date);
  }
  return [days[0], days[1]];
}

export function demoReservations(today: string): DemoReservation[] {
  const days = openingDays(today);

  return ROWS.map(
    ([day, time, partySize, name, status, source, note], index) => {
      const date = days[day];
      // Nobody can have arrived, or failed to, before the day itself.
      const tooEarly =
        date > today && (status === "arrived" || status === "no_show");
      return {
        date,
        time,
        partySize,
        name,
        // Addresses and numbers reserved for fiction.
        email: source === "online" ? `client${index + 1}@example.com` : null,
        phone: `06 39 98 00 ${String(index + 1).padStart(2, "0")}`,
        note: note ?? null,
        status: tooEarly ? "confirmed" : status,
        source,
      };
    },
  );
}

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

/** False unless the URL clearly names a database on this machine. */
function isLocalDatabase(url: string | undefined): boolean {
  if (!url || !URL.canParse(url)) return false;
  const { hostname, searchParams } = new URL(url);
  // `?host=` would override the host name when `pg` connects.
  return LOCAL_HOSTS.includes(hostname) && !searchParams.has("host");
}

/**
 * Resets the demo data, all or nothing. It DELETES EVERY RESERVATION.
 * `client` must be a single connection, for the transaction to hold.
 */
export async function seedDemoData(
  client: Queryable,
  {
    today,
    hashPassword,
    environment,
    databaseUrl,
  }: {
    today: string;
    hashPassword: (password: string) => Promise<string>;
    environment: string | undefined;
    databaseUrl: string | undefined;
  },
): Promise<number> {
  if (environment === "production") {
    throw new Error("Le seed est interdit en production.");
  }
  // NODE_ENV is often unset on a server: the database must be local too. The
  // message leaves the URL out, as it carries a password.
  if (!isLocalDatabase(databaseUrl)) {
    throw new Error(
      "Le seed est réservé à une base locale (localhost dans DATABASE_URL).",
    );
  }
  return resetDemoData(client, { today, hashPassword });
}

/**
 * The reset itself, without the guards of `seedDemoData`: the caller has
 * already made sure the database may be overwritten (`npm run seed` checks the
 * environment, the service start checks that the database is empty).
 */
export async function resetDemoData(
  client: Queryable,
  {
    today,
    hashPassword,
  }: {
    today: string;
    hashPassword: (password: string) => Promise<string>;
  },
): Promise<number> {
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const reservations = demoReservations(today);

  await client.query("BEGIN");
  try {
    await client.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING",
      [DEMO_EMAIL, passwordHash],
    );
    await client.query("UPDATE slots SET capacity = $1", [DEMO_CAPACITY]);
    await client.query("DELETE FROM reservations");

    for (const r of reservations) {
      const { rows } = await client.query(
        `INSERT INTO reservations
           (slot_id, date, party_size, name, email, phone, note, status, source)
         SELECT id, $3::date, $4::int, $5::text, $6::text, $7::text, $8::text,
           $9::text, $10::text
         FROM slots WHERE weekday = $1 AND time = $2::time
         RETURNING id`,
        [
          isoWeekday(r.date),
          r.time,
          r.date,
          r.partySize,
          r.name,
          r.email,
          r.phone,
          r.note,
          r.status,
          r.source,
        ],
      );
      if (!rows.length) {
        throw new Error(`Créneau introuvable : ${r.date} à ${r.time}.`);
      }
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }

  return reservations.length;
}
