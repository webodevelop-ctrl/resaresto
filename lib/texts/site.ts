import type { Lang } from "@/lib/i18n";

// Shared by the public pages: default metadata, header and footer.
const fr = {
  description:
    "Chez Lina, bistrot de quartier à Paris. Réservez votre table en ligne, du mardi au samedi, midi et soir.",
  shareImageAlt:
    "La salle le soir : des tables dressées le long d'une banquette, sous une lumière chaude.",
  navigation: "Navigation principale",
  menu: "La carte",
  findUs: "Nous trouver",
  book: "Réserver une table",
  team: "Espace équipe",
};

const en: typeof fr = {
  description:
    "Chez Lina, a neighbourhood bistro in Paris. Book your table online, Tuesday to Saturday, lunch and dinner.",
  shareImageAlt:
    "The dining room in the evening: tables set along a banquette, in warm light.",
  navigation: "Main navigation",
  menu: "Menu",
  findUs: "Find us",
  book: "Book a table",
  team: "Staff area",
};

export const SITE_TEXTS: Record<Lang, typeof fr> = { fr, en };
