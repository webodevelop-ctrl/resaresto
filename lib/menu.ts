export type Dish = { name: string; detail?: string; price: number };

// The menu is fixed. Dishes and prices, in euros, are fictional.
export const STARTERS: Dish[] = [
  { name: "Œuf mayonnaise", price: 7 },
  { name: "Poireaux vinaigrette", detail: "noisettes", price: 9 },
  { name: "Terrine de campagne", detail: "cornichons", price: 10 },
  { name: "Soupe à l'oignon", detail: "gratinée", price: 11 },
];

export const MAINS: Dish[] = [
  { name: "Bavette, frites", detail: "herbes fraîches", price: 22 },
  { name: "Bœuf en cocotte", detail: "pain de campagne", price: 23 },
  { name: "Poulet rôti", detail: "purée, jus court", price: 20 },
  { name: "Dos de cabillaud", detail: "épinards, beurre blanc", price: 24 },
  { name: "Gratin de blettes", detail: "comté", price: 17 },
];

export const DESSERTS: Dish[] = [
  { name: "Crème caramel", price: 8 },
  { name: "Mousse au chocolat", price: 8 },
  { name: "Tarte fine aux pommes", price: 9 },
  { name: "Assiette de fromages", price: 11 },
];
