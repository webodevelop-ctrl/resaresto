export type Migration = { name: string; sql: string };

export type Queryable = {
  query: (
    text: string,
    values?: unknown[],
  ) => Promise<{ rows: Record<string, unknown>[] }>;
};

/** Returns the SQL between the `-- up` and `-- down` markers. */
export function parseUp(name: string, content: string): string {
  const match = /^-- up[ \t]*$([\s\S]*?)^-- down[ \t]*$/m.exec(content);
  if (!match) {
    throw new Error(
      `Migration ${name} : blocs « -- up » et « -- down » attendus.`,
    );
  }
  return match[1].trim();
}

/** Applies pending migrations in name order, each in its own transaction. */
export async function applyMigrations(
  client: Queryable,
  migrations: Migration[],
): Promise<string[]> {
  await client.query(
    "CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
  );
  const { rows } = await client.query("SELECT name FROM schema_migrations");
  const done = new Set(rows.map((row) => row.name));
  const pending = migrations
    .filter((migration) => !done.has(migration.name))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const { name, sql } of pending) {
    const up = parseUp(name, sql);
    await client.query("BEGIN");
    try {
      await client.query(up);
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [
        name,
      ]);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }

  return pending.map((migration) => migration.name);
}
