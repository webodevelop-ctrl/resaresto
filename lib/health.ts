import { getPool } from "./db";

/** Rejects when the database does not answer. */
export async function pingDatabase(): Promise<void> {
  await getPool().query("SELECT 1");
}
