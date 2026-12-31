import { withSession } from "@/lib/auth";
import type { listSlots, updateSlotCapacity } from "@/lib/slots";
import { CAPACITY_MAX, parseCapacity, parseSlotId } from "./validation";

type ListDependencies = { listSlots: typeof listSlots };
type UpdateDependencies = { updateSlotCapacity: typeof updateSlotCapacity };
type SlotContext = { params: Promise<{ id: string }> };

export function createGetHandler({ listSlots }: ListDependencies) {
  return withSession(async () => Response.json(await listSlots()));
}

export function createPatchHandler({ updateSlotCapacity }: UpdateDependencies) {
  return withSession(async (request, _session, { params }: SlotContext) => {
    const id = parseSlotId((await params).id);
    if (id === null) {
      return Response.json(
        { error: "Identifiant de créneau invalide." },
        { status: 400 },
      );
    }

    // Invalid JSON is handled like an empty body.
    const capacity = parseCapacity(await request.json().catch(() => null));
    if (capacity === null) {
      return Response.json(
        {
          error: "Saisie invalide.",
          fields: {
            capacity: `La capacité doit être un nombre entier de 0 à ${CAPACITY_MAX}.`,
          },
        },
        { status: 400 },
      );
    }

    const slot = await updateSlotCapacity(id, capacity);
    return slot
      ? Response.json(slot)
      : Response.json({ error: "Créneau introuvable." }, { status: 404 });
  });
}
