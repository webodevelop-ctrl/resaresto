export const CAPACITY_MAX = 999;

/** Returns null unless the URL parameter is a positive integer. */
export function parseSlotId(value: string): number | null {
  return /^[1-9]\d{0,8}$/.test(value) ? Number(value) : null;
}

/** Returns null unless the body holds an integer capacity from 0 to 999. */
export function parseCapacity(body: unknown): number | null {
  if (typeof body !== "object" || body === null) return null;
  const { capacity } = body as Record<string, unknown>;
  return typeof capacity === "number" &&
    Number.isInteger(capacity) &&
    capacity >= 0 &&
    capacity <= CAPACITY_MAX
    ? capacity
    : null;
}
