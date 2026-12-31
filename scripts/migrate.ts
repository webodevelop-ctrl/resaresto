// Applies the pending `-- up` blocks of migrations/*.sql, in file name order.
import { readdir, readFile } from "node:fs/promises";
import { getPool } from "../lib/db.ts";
import { parseMigration } from "../lib/migrations.ts";

const directory = new URL("../migrations/", import.meta.url);

const pool = getPool();
const client = await pool.connect();
try {
  // Session lock: two concurrent runs cannot apply the same migration.
  await client.query("SELECT pg_advisory_lock(hashtext('resaresto:migrate'))");
  await client.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
       name text PRIMARY KEY,
       applied_at timestamptz NOT NULL DEFAULT now()
     )`,
  );
  const { rows } = await client.query<{ name: string }>(
    "SELECT name FROM schema_migrations",
  );
  const applied = new Set(rows.map((row) => row.name));
  const files = (await readdir(directory))
    .filter((file) => file.endsWith(".sql"))
    .sort();
  const pending = files.filter((file) => !applied.has(file));

  for (const file of pending) {
    const { up } = parseMigration(
      await readFile(new URL(file, directory), "utf8"),
    );
    await client.query("BEGIN");
    try {
      await client.query(up);
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [
        file,
      ]);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw new Error(`Échec de la migration ${file}`, { cause: error });
    }
    console.log(`Migration appliquée : ${file}`);
  }
  if (pending.length === 0) {
    console.log("Aucune migration à appliquer.");
  }
} finally {
  // Closing the connection also releases the lock.
  client.release(true);
  await pool.end();
}
