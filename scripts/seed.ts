import { hash } from "@node-rs/argon2";
import { pool } from "../lib/db.ts";
import { todayInParis } from "../lib/reservations/dates.ts";
import { DEMO_EMAIL, seedDemoData } from "./demo-data.ts";

try {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL n'est pas défini (voir .env.example).");
  }
  const client = await pool.connect();
  try {
    const count = await seedDemoData(client, {
      today: todayInParis(),
      hashPassword: (password) => hash(password),
      environment: process.env.NODE_ENV,
      databaseUrl: process.env.DATABASE_URL,
    });
    console.log(
      `Données de démo prêtes : ${count} réservations, compte ${DEMO_EMAIL}.`,
    );
  } finally {
    client.release();
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
