// Imports carry their extension: scripts/seed.ts runs directly in Node.
import { addDays, isOpenDay } from "./dates.ts";
import type { NewReservation, ReservationStatus } from "./reservations.ts";

export type DemoReservation = NewReservation & { status: ReservationStatus };

/** The first two open days, starting from the given day included. */
export function nextTwoOpenDays(from: string): [string, string] {
  const days: string[] = [];
  for (let day = from; days.length < 2; day = addDays(day, 1)) {
    if (isOpenDay(day)) days.push(day);
  }
  return [days[0], days[1]];
}

/** Fictional reservations, within 10 seats per slot. */
export function buildDemoReservations(from: string): DemoReservation[] {
  const [first, second] = nextTwoOpenDays(from);
  const booked = { note: null, status: "booked" } as const;

  return [
    {
      ...booked,
      date: first,
      time: "12:30",
      partySize: 2,
      name: "Camille Martin",
      email: "camille.martin@example.com",
      phone: "01 99 00 10 01",
    },
    {
      ...booked,
      date: first,
      time: "13:00",
      partySize: 3,
      name: "Sacha Bernard",
      email: "sacha.bernard@example.com",
      phone: "01 99 00 10 02",
      status: "cancelled",
    },
    {
      ...booked,
      date: first,
      time: "19:30",
      partySize: 5,
      name: "Dominique Petit",
      email: "dominique.petit@example.com",
      phone: "01 99 00 10 03",
      note: "Une chaise haute, s'il vous plaît.",
    },
    // 20:00 on the first day: 6 seats taken out of 10.
    {
      ...booked,
      date: first,
      time: "20:00",
      partySize: 4,
      name: "Alix Robert",
      email: "alix.robert@example.com",
      phone: "01 99 00 10 04",
      note: "Allergie aux noix.",
    },
    {
      ...booked,
      date: first,
      time: "20:00",
      partySize: 2,
      name: "Charlie Durand",
      email: "charlie.durand@example.com",
      phone: "01 99 00 10 05",
    },
    {
      ...booked,
      date: first,
      time: "21:00",
      partySize: 2,
      name: "Morgan Leroy",
      email: "morgan.leroy@example.com",
      phone: "01 99 00 10 06",
    },
    // Taken by phone: no email, more than 8 people.
    {
      ...booked,
      date: second,
      time: "12:00",
      partySize: 9,
      name: "Claude Moreau",
      email: null,
      phone: "01 99 00 10 07",
      note: "Repas d'équipe.",
    },
    {
      ...booked,
      date: second,
      time: "13:30",
      partySize: 1,
      name: "Andréa Simon",
      email: "andrea.simon@example.com",
      phone: "01 99 00 10 08",
    },
    {
      ...booked,
      date: second,
      time: "20:00",
      partySize: 4,
      name: "Maxime Laurent",
      email: "maxime.laurent@example.com",
      phone: "01 99 00 10 09",
    },
    {
      ...booked,
      date: second,
      time: "20:30",
      partySize: 6,
      name: "Lou Garcia",
      email: "lou.garcia@example.com",
      phone: "01 99 00 10 10",
      note: "Anniversaire.",
    },
  ];
}
