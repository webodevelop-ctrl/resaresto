import type { Lang } from "@/lib/i18n";

// "\u00a0" is a non-breaking space: it prevents an ugly line break.
const fr = {
  title: "Page introuvable | Chez Lina",
  heading: "Cette page n’existe\u00a0pas.",
  // Followed by the phone number.
  help: "Pour une table, réservez depuis l’accueil ou appelez le",
  book: "Réserver une table",
  home: "Retour à l’accueil",
};

const en: typeof fr = {
  title: "Page not found | Chez Lina",
  heading: "This page doesn’t\u00a0exist.",
  help: "For a table, book from the home page or call",
  book: "Book a table",
  home: "Back to the home page",
};

export const NOT_FOUND_TEXTS: Record<Lang, typeof fr> = { fr, en };
