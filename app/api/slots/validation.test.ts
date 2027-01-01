import { expect, it } from "vitest";
import { parseCapacity, parseSlotId } from "./validation";

it("accepts a positive integer id", () => {
  expect(parseSlotId("12")).toBe(12);
});

it.each(["", "0", "01", " 12", "-1", "1.5", "abc", "1e3", "9999999999"])(
  "rejects the id %j",
  (value) => {
    expect(parseSlotId(value)).toBeNull();
  },
);

it.each([0, 10, 999])("accepts the capacity %d", (capacity) => {
  expect(parseCapacity({ capacity })).toBe(capacity);
});

it.each([
  null,
  "text",
  {},
  { capacity: null },
  { capacity: "10" },
  { capacity: -1 },
  { capacity: 2.5 },
  { capacity: 1000 },
])("rejects the body %j", (body) => {
  expect(parseCapacity(body)).toBeNull();
});
