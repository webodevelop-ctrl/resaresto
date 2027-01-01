import { PUBLIC_PARTY_MAX, RESTAURANT_PHONE } from "@/lib/booking";
import type { Lang } from "@/lib/i18n";

// The functions stay in the client components, which import this file: a
// server component cannot pass them on.
const fr = {
  title: "Réserver une table | Chez Lina",
  description:
    "Choisissez le jour, l'heure et le nombre de personnes : votre table chez Lina est réservée aussitôt.",

  heading: "Réservez votre\u00a0table.",
  photo:
    "Un coin de la salle : murs en bois, tables nappées de blanc, verres et fleurs séchées.",

  book: "Réserver une table",
  pending: "Réservation en cours…",
  day: "Jour",
  partySize: "Personnes",
  largeParty: `Plus de ${PUBLIC_PARTY_MAX} personnes\u00a0?`,
  call: `Appelez le ${RESTAURANT_PHONE}`,

  time: "Heure",
  lunch: "Midi",
  dinner: "Soir",
  formatSeats(count: number): string {
    if (count === 0) return "Complet";
    return count === 1 ? "1 place" : `${count} places`;
  },
  fullDay: (party: string) =>
    `Plus assez de places ce jour-là pour ${party}. Choisissez un autre jour.`,
  fullTime: (time: string, party: string) =>
    `Plus assez de places à ${time} pour ${party}. Choisissez une autre heure.`,
  seatsFailed: "Les places n'ont pas pu être affichées.",
  retry: "Réessayer",

  contact: "Vos coordonnées",
  name: "Nom",
  email: "E-mail",
  phone: "Téléphone",
  note: "Note (facultatif)",

  booked: "C'est réservé.",
  emailSent:
    "Vous allez recevoir un e-mail, avec un lien pour voir ou annuler votre réservation.",
  change: "Pour un changement, appelez le",
  bookAnother: "Réserver une autre table",
  backHome: "Retour à l'accueil",
};

const en: typeof fr = {
  title: "Book a table | Chez Lina",
  description:
    "Choose the day, the time and the number of guests: your table at Chez Lina is booked straight away.",

  heading: "Book your\u00a0table.",
  photo:
    "A corner of the dining room: wooden walls, white tablecloths, glasses and dried flowers.",

  book: "Book a table",
  pending: "Booking your table…",
  day: "Day",
  partySize: "Guests",
  largeParty: `More than ${PUBLIC_PARTY_MAX} guests?`,
  call: `Call ${RESTAURANT_PHONE}`,

  time: "Time",
  lunch: "Lunch",
  dinner: "Dinner",
  formatSeats: (count) => (count === 0 ? "Full" : `${count} left`),
  fullDay: (party) =>
    `Not enough seats left that day for ${party}. Please choose another day.`,
  fullTime: (time, party) =>
    `Not enough seats left at ${time} for ${party}. Please choose another time.`,
  seatsFailed: "We couldn't load the available seats.",
  retry: "Try again",

  contact: "Your details",
  name: "Name",
  email: "Email",
  phone: "Phone",
  note: "Note (optional)",

  booked: "It's booked.",
  emailSent:
    "You will receive an email in French, with a link to view or cancel your booking.",
  change: "To change your booking, call",
  bookAnother: "Book another table",
  backHome: "Back to the home page",
};

export const RESERVER_TEXTS: Record<Lang, typeof fr> = { fr, en };
