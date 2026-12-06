import { resetDemoData } from "./demo-data.ts";
import type { Queryable } from "./migrations.ts";

/**
 * Retries a first query until the database answers. A paused Aurora cluster
 * needs about 15 seconds, and more after a long pause, to wake up.
 */
export async function waitForDatabase(
  ping: () => Promise<unknown>,
  {
    attempts = 18,
    delayMs = 10_000,
    sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)),
    log = console.log,
  }: {
    attempts?: number;
    delayMs?: number;
    sleep?: (ms: number) => Promise<unknown>;
    log?: (message: string) => void;
  } = {},
): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    try {
      await ping();
      return;
    } catch (error) {
      if (attempt >= attempts) throw error;
      log(`Base de données injoignable (essai ${attempt}/${attempts}).`);
      await sleep(delayMs);
    }
  }
}

/**
 * Fills a database that has no account and no reservation with the demo data.
 * Returns the number of demo reservations, or null when the database already
 * holds something and is left alone.
 */
export async function seedDemoDataIfEmpty(
  client: Queryable,
  options: {
    today: string;
    hashPassword: (password: string) => Promise<string>;
  },
): Promise<number | null> {
  const { rows } = await client.query(
    "SELECT (SELECT count(*) FROM users) + (SELECT count(*) FROM reservations) AS total",
  );
  if (Number(rows[0]?.total) !== 0) return null;
  return resetDemoData(client, options);
}
