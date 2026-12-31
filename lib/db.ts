import pg from "pg";

// Keep `date` columns as "YYYY-MM-DD" text: a JS Date would shift the day.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

// Stored on globalThis so that hot reload in development reuses the same pool.
const globalForDb = globalThis as typeof globalThis & { dbPool?: pg.Pool };

/** The single PostgreSQL pool, created on first use. */
export function getPool(): pg.Pool {
  if (!globalForDb.dbPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set");
    }
    const pool = new pg.Pool({ connectionString });
    // Without a listener, an error on an idle connection would crash Node.
    pool.on("error", (error) => {
      console.error("PostgreSQL pool error:", error.message);
    });
    globalForDb.dbPool = pool;
  }
  return globalForDb.dbPool;
}
