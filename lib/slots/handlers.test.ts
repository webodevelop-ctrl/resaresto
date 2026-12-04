import { describe, expect, it, vi } from "vitest";
import { createSlotsHandlers } from "./handlers";
import type { SlotsRepository } from "./repository";

function setup({ signedIn = true } = {}) {
  const slots = [
    { id: 1, weekday: 2, time: "12:00", capacity: 10 },
    { id: 2, weekday: 2, time: "12:30", capacity: 10 },
  ];
  const repository: SlotsRepository = {
    list: vi.fn(async () => slots),
    updateCapacities: vi.fn<SlotsRepository["updateCapacities"]>(
      async (updates) => {
        const found = updates.map(({ id }) => slots.find((s) => s.id === id));
        if (found.includes(undefined)) return false;
        found.forEach((slot, i) => (slot!.capacity = updates[i].capacity));
        return true;
      },
    ),
  };
  const handlers = createSlotsHandlers({
    repository,
    getSession: async () => (signedIn ? { userId: 1 } : null),
  });
  const get = () => handlers.GET(new Request("http://test/api/slots"));
  const put = (body: unknown) =>
    handlers.PUT(
      new Request("http://test/api/slots", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    );

  return { repository, slots, get, put };
}

describe("slots handlers", () => {
  it("refuses anyone who is not signed in", async () => {
    const { repository, get, put } = setup({ signedIn: false });

    expect((await get()).status).toBe(401);
    expect((await put({ slots: [{ id: 1, capacity: 0 }] })).status).toBe(401);
    expect(repository.list).not.toHaveBeenCalled();
    expect(repository.updateCapacities).not.toHaveBeenCalled();
  });

  it("lists the slots", async () => {
    const { slots, get } = setup();

    const response = await get();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ slots });
  });

  it("changes only the given slot", async () => {
    const { slots, put } = setup();

    const response = await put({ slots: [{ id: 2, capacity: 0 }] });

    expect(response.status).toBe(200);
    expect(slots.map((slot) => slot.capacity)).toEqual([10, 0]);
  });

  it("answers 400 to an invalid capacity", async () => {
    const { repository, put } = setup();

    const response = await put({ slots: [{ id: 1, capacity: -1 }] });

    expect(response.status).toBe(400);
    expect(repository.updateCapacities).not.toHaveBeenCalled();
  });

  it("answers 404 to an unknown slot", async () => {
    const response = await setup().put({ slots: [{ id: 99, capacity: 1 }] });

    expect(response.status).toBe(404);
  });
});
