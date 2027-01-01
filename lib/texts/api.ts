import {
  BOOKING_WINDOW_DAYS,
  PUBLIC_PARTY_MAX,
  PUBLIC_UPCOMING_MAX,
  RESTAURANT_PHONE,
} from "@/lib/booking";
import type { Lang } from "@/lib/i18n";

// The messages a customer may get from the API, or from callApi when it fails.
const fr = {
  invalid: "Saisie invalide.",
  dateInvalid: "Choisissez une date valide.",
  datePast: "Cette date est passée.",
  dateTooFar: `Les réservations ouvrent ${BOOKING_WINDOW_DAYS} jours à l'avance.`,
  dateClosed: "Le restaurant est fermé le dimanche et le lundi.",
  timeMissing: "Choisissez un créneau.",
  timeUnknown: "Ce créneau n'existe pas.",
  partySizeInvalid: "Indiquez le nombre de personnes.",
  partySizeTooLarge: `Au-delà de ${PUBLIC_PARTY_MAX} personnes, appelez-nous au ${RESTAURANT_PHONE}.`,
  nameInvalid: (maxLength: number) =>
    `Saisissez un nom de ${maxLength} caractères au plus.`,
  nameNotPlain: "Saisissez un nom sur une ligne, sans adresse web.",
  emailInvalid: "Saisissez une adresse e-mail valide.",
  phoneInvalid:
    "Saisissez un numéro de téléphone complet, avec l'indicatif s'il est étranger.",
  noteTooLong: (maxLength: number) =>
    `La note est limitée à ${maxLength} caractères.`,

  slotFull: "Ce créneau est complet. Choisissez-en un autre.",
  seatsLeft: (seats: number) =>
    `Il ne reste que ${seats} ${seats === 1 ? "place" : "places"} sur ce créneau.`,
  tooManyUpcoming: `Cette adresse a déjà ${PUBLIC_UPCOMING_MAX} réservations à venir. Pour une autre table, appelez-nous au ${RESTAURANT_PHONE}.`,
  tooManyRequests: `Trop de réservations depuis votre connexion. Réessayez plus tard ou appelez-nous au ${RESTAURANT_PHONE}.`,

  linkUnknown: `Ce lien ne correspond à aucune réservation. Vérifiez qu'il est complet, ou appelez-nous au ${RESTAURANT_PHONE}.`,
  notCancellable: `Cette réservation ne peut plus être annulée en ligne. Appelez-nous au ${RESTAURANT_PHONE}.`,

  unknownError: "Une erreur est survenue. Réessayez.",
  noConnection: "Connexion impossible. Vérifiez le réseau et réessayez.",
};

const en: typeof fr = {
  invalid: "Please check your details.",
  dateInvalid: "Choose a valid date.",
  datePast: "This date has passed.",
  dateTooFar: `Bookings open ${BOOKING_WINDOW_DAYS} days in advance.`,
  dateClosed: "The restaurant is closed on Sundays and Mondays.",
  timeMissing: "Choose a time.",
  timeUnknown: "This time isn't available. Choose another one.",
  partySizeInvalid: "Enter the number of guests.",
  partySizeTooLarge: `For more than ${PUBLIC_PARTY_MAX} guests, please call us on ${RESTAURANT_PHONE}.`,
  nameInvalid: (maxLength) => `Enter a name of up to ${maxLength} characters.`,
  nameNotPlain: "Enter a name on one line, without a web address.",
  emailInvalid: "Enter a valid email address.",
  phoneInvalid:
    "Enter a full phone number, with the country code if it isn't French.",
  noteTooLong: (maxLength) => `Notes are limited to ${maxLength} characters.`,

  slotFull: "This time is fully booked. Choose another one.",
  seatsLeft: (seats) =>
    `Only ${seats} ${seats === 1 ? "seat" : "seats"} left at this time.`,
  tooManyUpcoming: `This email address already has ${PUBLIC_UPCOMING_MAX} upcoming bookings. To book another table, please call us on ${RESTAURANT_PHONE}.`,
  tooManyRequests: `Too many bookings from your connection. Try again later or call us on ${RESTAURANT_PHONE}.`,

  linkUnknown: `This link doesn't match any booking. Check that it is complete, or call us on ${RESTAURANT_PHONE}.`,
  notCancellable: `This booking can no longer be cancelled online. Please call us on ${RESTAURANT_PHONE}.`,

  unknownError: "Something went wrong. Please try again.",
  noConnection: "Unable to connect. Check your network and try again.",
};

export const API_TEXTS: Record<Lang, typeof fr> = { fr, en };
