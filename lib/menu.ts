// The fixed menu (SPEC.md §3). Invented for the project; prices in euros.

export type Dish = { name: string; price: number };

export type MenuSection = { title: string; dishes: Dish[] };

export const menu = {
  starters: {
    title: "Entrées",
    dishes: [
      { name: "Salade de crudités aux herbes", price: 9 },
      { name: "Soupe à l’oignon gratinée", price: 10 },
      { name: "Œufs mayonnaise", price: 7 },
    ],
  },
  mains: {
    title: "Plats",
    dishes: [
      { name: "Canard, magret et cuisse, jus corsé", price: 26 },
      { name: "Steak-frites", price: 24 },
      { name: "Gnocchis au beurre de sauge", price: 19 },
    ],
  },
  desserts: {
    title: "Desserts",
    dishes: [
      { name: "Coupe chocolat et fraise", price: 10 },
      { name: "Crème brûlée", price: 9 },
      { name: "Tarte fine aux pommes", price: 9 },
    ],
  },
} satisfies Record<string, MenuSection>;
