import { getPool } from "./db";

export type Slot = { id: number; time: string; capacity: number };

/** Every slot of a day, in time order. */
export async function listSlots(): Promise<Slot[]> {
  const { rows } = await getPool().query<Slot>(
    "SELECT id, time, capacity FROM slots ORDER BY time",
  );
  return rows;
}

/** Returns null when the slot does not exist. */
export async function updateSlotCapacity(
  id: number,
  capacity: number,
): Promise<Slot | null> {
  const { rows } = await getPool().query<Slot>(
    `UPDATE slots SET capacity = $2 WHERE id = $1
     RETURNING id, time, capacity`,
    [id, capacity],
  );
  return rows[0] ?? null;
}
