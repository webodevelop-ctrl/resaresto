import { PUBLIC_PARTY_MAX, RESTAURANT_PHONE } from "@/lib/booking";
import type { Lang } from "@/lib/i18n";

// "\u00a0" is a non-breaking space: it prevents an ugly line break.
// Each item of `heading`, `facts` and `contactTitle` is a line of its own.
const fr = {
  title: "Privatiser le restaurant | Chez Lina",
  description: `Pour vos groupes de plus de ${PUBLIC_PARTY_MAX} personnes : anniversaires, repas d'équipe, fêtes de famille. Jusqu'à 40 couverts, du mardi au samedi.`,

  heading: ["Privatiser", "le restaurant"],
  intro: `Pour vos groupes de plus de ${PUBLIC_PARTY_MAX}\u00a0personnes : anniversaires, repas d’équipe, fêtes de\u00a0famille.`,
  photo:
    "Une salle le soir : des tables dressées le long d'une banquette, sous une lumière chaude.",

  factsLabel: "La privatisation en bref",
  facts: [
    ["Jusqu’à", "40\u00a0couverts"],
    ["Midi ou soir,", "du mardi au\u00a0samedi"],
    ["Un menu unique,", "choisi avec\u00a0Lina"],
  ],

  contactTitle: ["Parlons de\u00a0votre", "événement"],
  call: `Appeler le ${RESTAURANT_PHONE}`,
};

const en: typeof fr = {
  title: "Hire the whole restaurant | Chez Lina",
  description: `For groups of more than ${PUBLIC_PARTY_MAX} guests: birthdays, team meals, family celebrations. Up to 40 guests, Tuesday to Saturday.`,

  heading: ["Hire the whole", "restaurant"],
  intro: `For groups of more than ${PUBLIC_PARTY_MAX}\u00a0guests: birthdays, team meals, family\u00a0celebrations.`,
  photo:
    "A dining room in the evening: tables set along a banquette, in warm light.",

  factsLabel: "Private hire at a glance",
  facts: [
    ["Up to", "40\u00a0guests"],
    ["Lunch or dinner,", "Tuesday to\u00a0Saturday"],
    ["One set menu,", "chosen with\u00a0Lina"],
  ],

  contactTitle: ["Let’s talk", "about\u00a0your event"],
  call: `Call ${RESTAURANT_PHONE}`,
};

export const PRIVATE_HIRE_TEXTS: Record<Lang, typeof fr> = { fr, en };
