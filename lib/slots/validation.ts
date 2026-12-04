export type CapacityUpdate = { id: number; capacity: number };

export type ValidationResult =
  { ok: true; value: CapacityUpdate[] } | { ok: false; error: string };

export const SLOT_COUNT = 40;
export const CAPACITY_MAX = 1000;
const ID_MAX = 2_147_483_647; // PostgreSQL integer

const isIntegerBetween = (value: unknown, min: number, max: number) =>
  Number.isInteger(value) &&
  (value as number) >= min &&
  (value as number) <= max;

/** Validates `{ slots: [{ id, capacity }] }`: some or all of the week's slots. */
export function validateCapacities(body: unknown): ValidationResult {
  const slots = (body as { slots?: unknown } | null)?.slots;
  if (!Array.isArray(slots) || !slots.length || slots.length > SLOT_COUNT) {
    return {
      ok: false,
      error: `Envoyez de 1 à ${SLOT_COUNT} créneaux à modifier.`,
    };
  }

  const value: CapacityUpdate[] = [];
  for (const slot of slots) {
    const { id, capacity } = (slot ?? {}) as Record<string, unknown>;
    if (!isIntegerBetween(id, 1, ID_MAX)) {
      return { ok: false, error: "Identifiant de créneau invalide." };
    }
    if (!isIntegerBetween(capacity, 0, CAPACITY_MAX)) {
      return {
        ok: false,
        error: `La capacité doit être un nombre entier de 0 à ${CAPACITY_MAX}.`,
      };
    }
    value.push({ id: id as number, capacity: capacity as number });
  }

  if (new Set(value.map((slot) => slot.id)).size !== value.length) {
    return { ok: false, error: "Un créneau est présent plusieurs fois." };
  }

  return { ok: true, value };
}
