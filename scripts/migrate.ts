import { readdir, readFile } from "node:fs/promises";
import { pool } from "../lib/db.ts";
import { applyMigrations } from "./migrations.ts";

const directory = new URL("../migrations/", import.meta.url);

try {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL n'est pas défini (voir .env.example).");
  }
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
  } finally {
    client.release();
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
