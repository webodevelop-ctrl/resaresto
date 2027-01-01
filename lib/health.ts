import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { getPool } from "./db";
import { getPendingMigrations } from "./migrations";

/**
 * Rejects when the database does not answer, or when it lacks a migration that
 * this version of the code ships with.
 */
export async function checkDatabase(): Promise<void> {
  const { rows } = await getPool().query<{ name: string }>(
    "SELECT name FROM schema_migrations",
  );
  // next.config.ts copies this directory into the standalone build.
  const files = await readdir(join(process.cwd(), "migrations"));
  const pending = getPendingMigrations(
    files,
    rows.map((row) => row.name),
  );
  if (pending.length > 0) {
    throw new Error(`pending migrations: ${pending.join(", ")}`);
  }
}
