import pg from "pg";

// A reservation carries a calendar day, never an instant: keep PostgreSQL
// `date` columns as "YYYY-MM-DD" text instead of JavaScript Date objects.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

// Reuse the pool across hot reloads in development.
const globalForDb = globalThis as typeof globalThis & { pgPool?: pg.Pool };

export const pool =
  globalForDb.pgPool ??
  new pg.Pool({ connectionString: process.env.DATABASE_URL });

if (process.env.NODE_ENV !== "production") {
  globalForDb.pgPool = pool;
}
