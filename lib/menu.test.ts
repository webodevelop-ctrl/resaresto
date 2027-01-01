import { expect, it } from "vitest";
import { DESSERTS, MAINS, STARTERS } from "./menu";

const dishes = [...STARTERS, ...MAINS, ...DESSERTS];

it("gives each dish a name of its own and a price", () => {
  const names = dishes.map(({ name }) => name);

  expect(new Set(names).size).toBe(names.length);
  for (const { price } of dishes) {
    expect(price).toBeGreaterThan(0);
  }
});

it("keeps the menu short", () => {
  expect(dishes.length).toBeLessThanOrEqual(15);
});
