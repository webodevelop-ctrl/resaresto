import type { Lang } from "@/lib/i18n";

// A booked table, as /reserver and /reservation/[token] show it.
const fr = {
  photo:
    "La salle le soir : des tables dressées le long d'une banquette, sous une lumière chaude.",
  at: "à",
  tableFor: "Une table pour",
  name: "Nom",
  phone: "Téléphone",
  email: "E-mail",
  note: "Note",
  address: "Adresse",
  openMap: "(ouvrir le plan)",
};

const en: typeof fr = {
  photo:
    "The dining room in the evening: tables set along a banquette, in warm light.",
  at: "at",
  tableFor: "A table for",
  name: "Name",
  phone: "Phone",
  email: "Email",
  note: "Note",
  address: "Address",
  openMap: "(open the map)",
};

export const BOOKING_DETAIL_TEXTS: Record<Lang, typeof fr> = { fr, en };
