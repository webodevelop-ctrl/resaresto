import type { Lang } from "./i18n";

type DishText = { name: string; detail?: string };
export type Dish = Record<Lang, DishText> & { price: number };

// The menu is fixed. Dishes and prices, in euros, are fictional.
export const STARTERS: Dish[] = [
  {
    fr: { name: "Œuf mayonnaise" },
    en: { name: "Egg mayonnaise" },
    price: 7,
  },
  {
    fr: { name: "Poireaux vinaigrette", detail: "noisettes" },
    en: { name: "Leeks vinaigrette", detail: "hazelnuts" },
    price: 9,
  },
  {
    fr: { name: "Terrine de campagne", detail: "cornichons" },
    en: { name: "Country terrine", detail: "gherkins" },
    price: 10,
  },
  {
    fr: { name: "Soupe à l'oignon", detail: "gratinée" },
    en: { name: "French onion soup", detail: "with melted cheese" },
    price: 11,
  },
];

export const MAINS: Dish[] = [
  {
    fr: { name: "Bavette, frites", detail: "herbes fraîches" },
    en: { name: "Bavette steak, fries", detail: "fresh herbs" },
    price: 22,
  },
  {
    fr: { name: "Bœuf en cocotte", detail: "pain de campagne" },
    en: { name: "Beef casserole", detail: "country bread" },
    price: 23,
  },
  {
    fr: { name: "Poulet rôti", detail: "purée, jus court" },
    en: { name: "Roast chicken", detail: "mashed potatoes, gravy" },
    price: 20,
  },
  {
    fr: { name: "Dos de cabillaud", detail: "épinards, beurre blanc" },
    en: { name: "Cod loin", detail: "spinach, white butter sauce" },
    price: 24,
  },
  {
    fr: { name: "Gratin de blettes", detail: "comté" },
    en: { name: "Swiss chard gratin", detail: "Comté cheese" },
    price: 17,
  },
];

export const DESSERTS: Dish[] = [
  {
    fr: { name: "Crème caramel" },
    en: { name: "Crème caramel" },
    price: 8,
  },
  {
    fr: { name: "Mousse au chocolat" },
    en: { name: "Chocolate mousse" },
    price: 8,
  },
  {
    fr: { name: "Tarte fine aux pommes" },
    en: { name: "Thin apple tart" },
    price: 9,
  },
  {
    fr: { name: "Assiette de fromages" },
    en: { name: "Cheese plate" },
    price: 11,
  },
];
