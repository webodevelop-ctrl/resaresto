import { readdir, readFile } from "node:fs/promises";
import { hash } from "@node-rs/argon2";
import { pool } from "../lib/db.ts";
import { todayInParis } from "../lib/reservations/dates.ts";
import { applyMigrations } from "./migrations.ts";
import { seedDemoDataIfEmpty, waitForDatabase } from "./startup.ts";

// Run by the production service before `next start`: the migrations, then the
// demo data when SEED_DEMO_IF_EMPTY is "true" and the database is empty.
const directory = new URL("../migrations/", import.meta.url);

try {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL n'est pas défini (voir .env.example).");
  }
  await waitForDatabase(() => pool.query("SELECT 1"));
  const names = (await readdir(directory)).filter((f) => f.endsWith(".sql"));
  const migrations = await Promise.all(
    names.map(async (name) => ({
      name,
      sql: await readFile(new URL(name, directory), "utf8"),
    })),
  );
  const client = await pool.connect();
  try {
    const applied = await applyMigrations(client, migrations);
    console.log(
      applied.length
        ? `Migrations appliquées : ${applied.join(", ")}`
        : "Aucune migration à appliquer.",
    );
    if (process.env.SEED_DEMO_IF_EMPTY === "true") {
      const count = await seedDemoDataIfEmpty(client, {
        today: todayInParis(),
        hashPassword: (password) => hash(password),
      });
      console.log(
        count === null
          ? "Base non vide : données de démo non ajoutées."
          : `Base vide : ${count} réservations de démo ajoutées.`,
      );
    }
  } finally {
    client.release();
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
