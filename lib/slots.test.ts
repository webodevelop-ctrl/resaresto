import { beforeEach, expect, it, vi } from "vitest";
import { listSlots, updateSlotCapacity } from "./slots";

const query = vi.hoisted(() => vi.fn());
vi.mock("./db", () => ({ getPool: () => ({ query }) }));

const slot = { id: 6, time: "20:00", capacity: 10 };

beforeEach(() => {
  query.mockReset();
});

it("lists the slots", async () => {
  query.mockResolvedValue({ rows: [slot] });

  expect(await listSlots()).toEqual([slot]);
  expect(query).toHaveBeenCalledWith(expect.stringContaining("ORDER BY time"));
});

it("updates one slot, with values sent as parameters", async () => {
  query.mockResolvedValue({ rows: [{ ...slot, capacity: 4 }] });

  expect(await updateSlotCapacity(6, 4)).toEqual({ ...slot, capacity: 4 });
  expect(query).toHaveBeenCalledWith(expect.any(String), [6, 4]);
});

it("returns null for an unknown slot", async () => {
  query.mockResolvedValue({ rows: [] });

  expect(await updateSlotCapacity(99, 4)).toBeNull();
});
