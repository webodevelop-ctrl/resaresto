import type { Pool } from "pg";

/** `weekday` follows ISO 8601: 1 is Monday. `time` is "HH:MM". */
export type Slot = {
  id: number;
  weekday: number;
  time: string;
  capacity: number;
};

export type SlotsRepository = {
  list: () => Promise<Slot[]>;
  /** Updates every given slot, or none if one of them does not exist. */
  updateCapacities: (
    updates: { id: number; capacity: number }[],
  ) => Promise<boolean>;
};

export function createSlotsRepository(
  db: Pick<Pool, "query">,
): SlotsRepository {
  return {
    async list() {
      const { rows } = await db.query<Slot>(
        `SELECT id, weekday, to_char(time, 'HH24:MI') AS time, capacity
         FROM slots ORDER BY weekday, slots.time`,
      );
      return rows;
    },

    async updateCapacities(updates) {
      // A single statement, hence atomic without an explicit transaction.
      const { rowCount } = await db.query(
        `WITH input AS (
           SELECT * FROM unnest($1::int[], $2::int[]) AS t(id, capacity)
         )
         UPDATE slots SET capacity = input.capacity
         FROM input
         WHERE slots.id = input.id
           AND (SELECT count(*) FROM slots JOIN input USING (id))
             = (SELECT count(*) FROM input)`,
        [
          updates.map((update) => update.id),
          updates.map((update) => update.capacity),
        ],
      );
      return rowCount === updates.length;
    },
  };
}
