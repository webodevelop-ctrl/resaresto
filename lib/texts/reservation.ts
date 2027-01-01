import type { Lang } from "@/lib/i18n";

// "\u00a0" is a non-breaking space: it prevents an ugly line break.
// The phone number follows the sentences that end without a full stop.
const fr = {
  title: "Votre réservation | Chez Lina",

  loading: "Chargement de votre réservation…",
  errorTitle: "Votre réservation ne\u00a0s'affiche\u00a0pas.",
  retry: "Réessayer",
  book: "Réserver une table",

  bookedTitle: "Votre table.",
  bookAnother: "Réserver une autre table",
  backHome: "Retour à l'accueil",
  notCancellable:
    "Cette réservation ne peut plus être annulée en ligne. Une question\u00a0? Appelez le",

  cancelHint:
    "Un empêchement\u00a0? Vous pouvez annuler jusqu'au jour même. Pour un changement, appelez le",
  cancel: "Annuler ma réservation",
  cancelQuestion: "Annuler cette réservation\u00a0? Votre table sera libérée.",
  confirmCancel: "Oui, annuler",
  cancelling: "Annulation en cours…",
  keep: "Non, garder",

  cancelledTitle: "C'est annulé.",
  cancelled: "Votre réservation est annulée. Vous n'avez rien d'autre à faire.",
};

const en: typeof fr = {
  title: "Your booking | Chez Lina",

  loading: "Loading your booking…",
  errorTitle: "We can't show your\u00a0booking.",
  retry: "Try again",
  book: "Book a table",

  bookedTitle: "Your table.",
  bookAnother: "Book another table",
  backHome: "Back to the home page",
  notCancellable:
    "This booking can no longer be cancelled online. Any questions? Call",

  cancelHint:
    "Can't make it? You can cancel up to and including the day of your booking. To make a change, call",
  cancel: "Cancel my booking",
  cancelQuestion: "Cancel this booking? Your table will be released.",
  confirmCancel: "Yes, cancel",
  cancelling: "Cancelling…",
  keep: "No, keep it",

  cancelledTitle: "Cancelled.",
  cancelled: "Your booking is cancelled. There's nothing else you need to do.",
};

export const RESERVATION_TEXTS: Record<Lang, typeof fr> = { fr, en };
