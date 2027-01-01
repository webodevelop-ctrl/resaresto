import { PUBLIC_PARTY_MAX } from "@/lib/booking";
import type { Lang } from "@/lib/i18n";

// "\u00a0" is a non-breaking space: it prevents an ugly line break.
const fr = {
  title: "Chez Lina, bistrot de quartier à Paris",
  description:
    "Des classiques français, une carte courte. Réservez votre table en ligne, du mardi au samedi, midi et soir.",
  locale: "fr_FR",

  heading: ["Réservez", "votre table", "en ligne"],
  tagline: ["Bistrot de quartier à\u00a0Paris,", "du mardi au samedi"],
  bar: {
    book: "Réserver une table",
    day: "Jour",
    partySize: "Personnes",
    time: "Heure",
    lunch: "Midi",
    dinner: "Soir",
  },
  largeParty: `Plus de ${PUBLIC_PARTY_MAX} personnes\u00a0?`,
  privateHire: "Privatisez le restaurant",

  aboutTitle: "Un bistrot de\u00a0quartier, à\u00a0Paris.",
  about:
    "Des classiques français, une carte courte, une adresse simple où l'on revient. Du mardi au samedi, midi et soir.",

  menu: "La carte",
  starters: "Entrées",
  mains: "Plats",
  desserts: "Desserts",

  infoTitle: "On vous garde une\u00a0table.",
  lunch: "Midi",
  lunchHours: ["Du mardi au samedi", "Arrivées de 12h00 à 13h30"],
  dinner: "Soir",
  dinnerHours: ["Du mardi au samedi", "Arrivées de 19h30 à 21h00"],
  address: "Adresse",
  openMap: "(ouvrir le plan)",
  phone: "Téléphone",
  callUs: `Au-delà de ${PUBLIC_PARTY_MAX} personnes, appelez‑nous.`,
  closed: "Fermé le dimanche et le lundi.",

  photos: {
    room: "La salle le soir : des tables dressées le long d'une banquette, sous une lumière chaude.",
    tables:
      "Un coin de la salle : murs en bois, tables nappées de blanc, verres et fleurs séchées.",
    steak: "Une bavette tranchée et des frites aux herbes.",
    stew: "Du bœuf mijoté dans une cocotte rouge, avec du pain.",
    caramel:
      "Une crème caramel et une feuille de menthe, sur une assiette blanche.",
    kitchen:
      "En cuisine, une main tient une casserole au-dessus des assiettes.",
    reserved:
      "Un carton « Réservé » écrit à la main, posé sur une table en bois.",
  },
};

const en: typeof fr = {
  title: "Chez Lina, a neighbourhood bistro in Paris",
  description:
    "French classics and a short menu. Book your table online, Tuesday to Saturday, lunch and dinner.",
  locale: "en_GB",

  heading: ["Book", "your table", "online"],
  tagline: ["Neighbourhood bistro in\u00a0Paris,", "Tuesday to Saturday"],
  bar: {
    book: "Book a table",
    day: "Day",
    partySize: "Guests",
    time: "Time",
    lunch: "Lunch",
    dinner: "Dinner",
  },
  largeParty: `More than ${PUBLIC_PARTY_MAX} guests?`,
  privateHire: "Hire the whole restaurant",

  aboutTitle: "A local bistro in\u00a0Paris.",
  about:
    "French classics, a short menu, a simple place people come back to. Tuesday to Saturday, lunch and dinner.",

  menu: "The menu",
  starters: "Starters",
  mains: "Mains",
  desserts: "Desserts",

  infoTitle: "We'll keep a\u00a0table for\u00a0you.",
  lunch: "Lunch",
  lunchHours: ["Tuesday to Saturday", "Arrivals 12:00–1:30 pm"],
  dinner: "Dinner",
  dinnerHours: ["Tuesday to Saturday", "Arrivals 7:30–9:00 pm"],
  address: "Address",
  openMap: "(open the map)",
  phone: "Phone",
  callUs: `For more than ${PUBLIC_PARTY_MAX} guests, please call us.`,
  closed: "Closed on Sundays and Mondays.",

  photos: {
    room: "The dining room in the evening: tables set along a banquette, in warm light.",
    tables:
      "A corner of the dining room: wooden walls, white tablecloths, glasses and dried flowers.",
    steak: "Sliced bavette steak and fries with herbs.",
    stew: "Beef stewed in a red casserole dish, with bread.",
    caramel: "A crème caramel and a mint leaf on a white plate.",
    kitchen: "In the kitchen, a hand holds a saucepan over the plates.",
    reserved: "A handwritten “Réservé” (reserved) card on a wooden table.",
  },
};

export const HOME_TEXTS: Record<Lang, typeof fr> = { fr, en };
