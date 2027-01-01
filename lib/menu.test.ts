import { expect, it } from "vitest";
import { LANGS } from "./i18n";
import { DESSERTS, MAINS, STARTERS } from "./menu";

const dishes = [...STARTERS, ...MAINS, ...DESSERTS];

it.each(LANGS)("gives each dish a name of its own and a price (%s)", (lang) => {
  const names = dishes.map((dish) => dish[lang].name);

  expect(new Set(names).size).toBe(names.length);
  for (const { price } of dishes) {
    expect(price).toBeGreaterThan(0);
  }
});

it("keeps the menu short", () => {
  expect(dishes.length).toBeLessThanOrEqual(15);
});
