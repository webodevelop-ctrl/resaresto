import pg from "pg";

// A socket path, which starts with "/", is local too: see below.
const LOCAL_HOSTS = ["localhost", "127.0.0.1", "::1"];

/**
 * Throws unless the seed, which deletes every reservation, targets a local
 * database. Another host must be named in ALLOW_SEED_HOST.
 */
export function assertCanSeed(
  env: Partial<Record<string, string>> = process.env,
): void {
  if (env.NODE_ENV === "production") {
    throw new Error("Le seed ne s'exécute pas en production.");
  }
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  // Read by pg itself, without connecting: "?host=" also changes the host.
  const { host } = new pg.Client({ connectionString: env.DATABASE_URL });
  const isLocal = LOCAL_HOSTS.includes(host) || host.startsWith("/");
  if (!isLocal && env.ALLOW_SEED_HOST !== host) {
    throw new Error(
      `Le seed efface toutes les réservations, et la base n'est pas locale (${host}). Pour confirmer : ALLOW_SEED_HOST=${host}`,
    );
  }
}
