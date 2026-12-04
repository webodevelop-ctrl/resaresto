import { describe, expect, it } from "vitest";
import { validateCapacities } from "./validation";

const slots = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ id: i + 1, capacity: 10 }));

describe("validateCapacities", () => {
  it.each([1, 40])("accepts %i slots", (count) => {
    expect(validateCapacities({ slots: slots(count) })).toEqual({
      ok: true,
      value: slots(count),
    });
  });

  it.each([0, 1000])("accepts a capacity of %i", (capacity) => {
    expect(validateCapacities({ slots: [{ id: 1, capacity }] }).ok).toBe(true);
  });

  it("drops unknown fields", () => {
    expect(
      validateCapacities({ slots: [{ id: 1, capacity: 2, weekday: 3 }] }),
    ).toEqual({ ok: true, value: [{ id: 1, capacity: 2 }] });
  });

  it.each([
    ["no body", null],
    ["no list", {}],
    ["an empty list", { slots: [] }],
    ["41 slots", { slots: slots(41) }],
    ["a null slot", { slots: [null] }],
    ["a missing id", { slots: [{ capacity: 1 }] }],
    ["an id of 0", { slots: [{ id: 0, capacity: 1 }] }],
    ["a text id", { slots: [{ id: "1", capacity: 1 }] }],
    ["an oversized id", { slots: [{ id: 2 ** 31, capacity: 1 }] }],
    ["a missing capacity", { slots: [{ id: 1 }] }],
    ["a negative capacity", { slots: [{ id: 1, capacity: -1 }] }],
    ["a decimal capacity", { slots: [{ id: 1, capacity: 1.5 }] }],
    ["a text capacity", { slots: [{ id: 1, capacity: "10" }] }],
    ["a capacity of 1001", { slots: [{ id: 1, capacity: 1001 }] }],
    ["a repeated slot", { slots: [...slots(1), ...slots(1)] }],
  ])("rejects %s", (_label, body) => {
    expect(validateCapacities(body).ok).toBe(false);
  });
});
