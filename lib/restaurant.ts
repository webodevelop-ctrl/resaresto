// Fictitious restaurant details (SPEC.md §3).

export const restaurant = {
  name: "Chez Lina",
  street: "12 rue de l’Exemple",
  city: "75000 Paris",
  mapHref:
    "https://www.google.com/maps/search/?api=1&query=12+rue+de+l%E2%80%99Exemple%2C+75000+Paris",
  phone: "01 99 00 12 34",
  phoneHref: "tel:+33199001234",
  openDays: "Du mardi au samedi",
  closedDays: "Fermé le dimanche et le lundi",
  services: [
    { name: "Midi", from: "12h00", to: "13h30" },
    { name: "Soir", from: "19h30", to: "21h00" },
  ],
} as const;
