import {
  test as base,
  expect,
  type APIRequestContext,
  type Request,
} from "@playwright/test";
import { listBookableDays } from "../lib/booking";
import { addDays, today } from "../lib/dates";

// For the tests that write to the database. Needs the demo account (npm run
// seed). Whatever happens, the reservations made under the email of the test
// are cancelled afterwards, and only those.

/** "More than a month ahead", away from the days the team works on. */
const DAYS_AHEAD = 35;

export type NewBooking = {
  date: string;
  time: string;
  partySize: number;
};

type Saved = {
  id: number;
  date: string;
  time: string;
  email: string | null;
  status: string;
};

export type Bookings = {
  /** Unique to the test: every reservation it makes must carry it. */
  email: string;
  /** A far day on which nobody has booked any of these times. */
  findFreeDay: (times: string[]) => Promise<string>;
  seatsLeft: (date: string, time: string) => Promise<number>;
  /** Books through the public API. */
  book: (booking: NewBooking) => Promise<void>;
  /** The reservations of the test that still hold seats, on every day. */
  listActive: () => Promise<Saved[]>;
};

async function listReservations(
  team: APIRequestContext,
  date: string,
): Promise<Saved[]> {
  const response = await team.get(`/api/reservations?date=${date}`);
  if (!response.ok()) {
    throw new Error(`Cannot read ${date}: HTTP ${response.status()}`);
  }
  return response.json();
}

/** Every bookable day: a faulty page could book another day than the chosen one. */
async function listOwn(team: APIRequestContext, email: string) {
  const days = await Promise.all(
    listBookableDays().map((date) => listReservations(team, date)),
  );
  return days
    .flat()
    .filter((saved) => saved.email === email && saved.status !== "cancelled");
}

async function cancelOwn(team: APIRequestContext, email: string) {
  const failures: string[] = [];
  for (const { id, date, time } of await listOwn(team, email)) {
    const response = await team.patch(`/api/reservations/${id}`, {
      data: { status: "cancelled" },
    });
    if (!response.ok()) {
      failures.push(`#${id} ${date} ${time}: HTTP ${response.status()}`);
    }
  }
  const left = await listOwn(team, email);
  if (failures.length > 0 || left.length > 0) {
    throw new Error(
      `CLEANUP FAILED for ${email}. Still active: ${left.map(({ id }) => `#${id}`).join(", ")}. ${failures.join("; ")}`,
    );
  }
}

export const test = base.extend<{ bookings: Bookings }>({
  bookings: [
    async ({ page, playwright, baseURL }, provide, testInfo) => {
      const email = `e2e-${Date.now()}-${crypto.randomUUID().slice(0, 8)}@example.com`;
      const team = await playwright.request.newContext({ baseURL });
      const login = await team.post("/api/auth", {
        data: { email: "demo@example.com", password: "demo1234" },
      });
      // Before any booking: without the team account, nothing can be undone.
      expect(login.status(), "connexion au compte de démo").toBe(204);

      // Bookings still on their way: cleaning before they land would miss them.
      const pending = new Set<Request>();
      page.on("request", (request) => {
        if (
          request.method() === "POST" &&
          request.url().endsWith("/api/reservations")
        ) {
          pending.add(request);
        }
      });
      page.on("requestfinished", (request) => pending.delete(request));
      page.on("requestfailed", (request) => pending.delete(request));
      const sent: Promise<unknown>[] = [];

      await provide({
        email,

        async findFreeDay(times) {
          const firstDay = addDays(today(), DAYS_AHEAD);
          // Tests running at the same time never share a day.
          const days = listBookableDays().filter(
            (date, index) =>
              date >= firstDay &&
              index % testInfo.config.workers === testInfo.parallelIndex,
          );
          for (const date of days) {
            const saved = await listReservations(team, date);
            const isTaken = saved.some(
              ({ time, status }) =>
                status !== "cancelled" && times.includes(time),
            );
            if (!isTaken) return date;
          }
          throw new Error(`No free day far ahead for ${times.join(", ")}.`);
        },

        async seatsLeft(date, time) {
          const response = await team.get(`/api/availability?date=${date}`);
          expect(response.status()).toBe(200);
          const slots: { time: string; remaining: number }[] =
            await response.json();
          return slots.find((slot) => slot.time === time)!.remaining;
        },

        async book(booking) {
          const request = team.post("/api/reservations", {
            data: {
              ...booking,
              name: "Test Remplissage",
              email,
              phone: "01 99 00 00 01",
            },
          });
          sent.push(request);
          const response = await request;
          expect(response.status(), await response.text()).toBe(201);
        },

        listActive: () => listOwn(team, email),
      });

      try {
        await Promise.allSettled(sent);
        await expect
          .poll(() => pending.size, { message: "réservation encore en route" })
          .toBe(0);
      } finally {
        await cancelOwn(team, email);
        await team.dispose();
      }
    },
    // Its own time budget: the cleanup runs even after a test timeout.
    { timeout: 60_000 },
  ],
});

export { expect };
