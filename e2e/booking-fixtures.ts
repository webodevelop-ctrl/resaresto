// For the tests that write real reservations. They book far ahead, in a slot
// nobody else holds, and cancel everything they booked, even when they fail.
// Needs `npm run migrate`, `npm run seed` (demo account) and SESSION_SECRET in
// .env.
import { randomUUID } from "node:crypto";
import {
  type APIRequestContext,
  expect,
  type Page,
  test as base,
} from "@playwright/test";
import {
  addDays,
  BOOKING_WINDOW_DAYS,
  bookingDateError,
  todayInParis,
} from "../lib/reservations/dates.ts";

const DEMO = { email: "demo@example.com", password: "demo1234" };
/** More than a month ahead, whatever the month. */
const FIRST_DAY_AHEAD = 32;
// With a party of 8 (the online maximum), such a slot has no room for another
// 8, and two online reservations are enough to fill it.
const MIN_CAPACITY = 9;
const MAX_CAPACITY = 15;

type Reservation = {
  id: number;
  date: string;
  time: string;
  partySize: number;
  name: string;
  status: string;
};

export type Slot = { date: string; time: string; capacity: number };

export type Booking = {
  /** Starts the name of everything this test books. */
  tag: string;
  /** A new address at each call. */
  email: () => string;
  /** A slot without any active reservation, never shared with another worker. */
  freeSlot: () => Promise<Slot>;
  /** Books online, as an anonymous visitor. */
  book: (slot: Slot, partySize: number) => Promise<void>;
  /** What this test booked on that date, cancelled reservations included. */
  mine: (date: string) => Promise<Reservation[]>;
};

/** The days that can be booked, from `ahead` days from today in Paris. */
function bookableDays(ahead: number): string[] {
  const today = todayInParis();
  const days: string[] = [];
  for (let offset = ahead; offset <= BOOKING_WINDOW_DAYS; offset++) {
    const day = addDays(today, offset);
    if (!bookingDateError(day, today)) days.push(day);
  }
  return days;
}

async function listDate(staff: APIRequestContext, date: string) {
  const response = await staff.get(`/api/reservations?date=${date}`);
  expect(response.status(), `liste du ${date}`).toBe(200);
  return (await response.json()).reservations as Reservation[];
}

async function setStatus(
  staff: APIRequestContext,
  id: number,
  status: string,
): Promise<void> {
  const response = await staff.patch(`/api/reservations/${id}`, {
    data: { status },
  });
  expect(response.status(), `réservation ${id} vers ${status}`).toBe(200);
}

/**
 * Cancels every active reservation whose name starts with `tag`. All days are
 * read, so a reservation saved on an unexpected date is found too.
 */
async function cancelAll(staff: APIRequestContext, tag: string) {
  const days = bookableDays(0);
  const active = async () => {
    const lists = await Promise.all(days.map((day) => listDate(staff, day)));
    return lists
      .flat()
      .filter((r) => r.name.startsWith(tag) && r.status !== "cancelled");
  };
  const results = await Promise.allSettled(
    (await active()).map(async ({ id, status }) => {
      if (status !== "confirmed") await setStatus(staff, id, "confirmed");
      await setStatus(staff, id, "cancelled");
    }),
  );
  const left = await active();
  if (left.length > 0) {
    const ids = left.map((r) => `${r.id} (${r.date} ${r.time})`).join(", ");
    const reasons = results
      .flatMap((r) => (r.status === "rejected" ? [String(r.reason)] : []))
      .join("\n");
    throw new Error(
      `Nettoyage incomplet, à annuler à la main : ${ids}\n${reasons}`,
    );
  }
}

/** Reservations sent by the page and not answered yet. */
function watchBookings(page: Page): Promise<unknown>[] {
  const sent: Promise<unknown>[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (request.method() === "POST" && pathname === "/api/reservations") {
      sent.push(request.response().catch(() => null));
    }
  });
  return sent;
}

export const test = base.extend<{ booking: Booking }>({
  booking: [
    async ({ playwright, baseURL, page, request }, provide, testInfo) => {
      // Signed in before anything is booked: no account, no reservation.
      const anonymous = await playwright.request.newContext({ baseURL });
      const login = await anonymous.post("/api/auth", { data: DEMO });
      expect(login.status(), "connexion du compte de démo").toBe(204);
      // The cookie is `Secure` and the site is on plain HTTP: sent by hand.
      const cookie = login.headers()["set-cookie"].split(";")[0];
      await anonymous.dispose();
      const staff = await playwright.request.newContext({
        baseURL,
        extraHTTPHeaders: { Cookie: cookie },
      });

      const id = randomUUID().slice(0, 8);
      const tag = `TEST e2e ${id}`;
      let emails = 0;
      const email = () => `e2e-${id}-${++emails}@example.com`;
      const sent = watchBookings(page);

      async function freeSlot(): Promise<Slot> {
        const response = await staff.get("/api/slots");
        expect(response.status()).toBe(200);
        const slots = (await response.json()).slots as {
          weekday: number;
          time: string;
          capacity: number;
        }[];

        // Each date and time belongs to a single worker, so tests running
        // side by side cannot pick the same one.
        const candidates = bookableDays(FIRST_DAY_AHEAD).flatMap((date) => {
          const day = Date.parse(`${date}T00:00:00Z`) / 86_400_000;
          const weekday = new Date(`${date}T00:00:00Z`).getUTCDay() || 7;
          return slots
            .filter((slot) => slot.weekday === weekday)
            .sort((a, b) => a.time.localeCompare(b.time))
            .map(({ time, capacity }, index) => ({
              date,
              time,
              capacity,
              owner: (day * 8 + index) % testInfo.config.workers,
            }))
            .filter(
              (slot) =>
                slot.owner === testInfo.parallelIndex &&
                slot.capacity >= MIN_CAPACITY &&
                slot.capacity <= MAX_CAPACITY,
            );
        });

        // A random start spreads two runs launched at the same time.
        const start = Math.floor(Math.random() * candidates.length);
        for (let i = 0; i < candidates.length; i++) {
          const { date, time, capacity } =
            candidates[(start + i) % candidates.length];
          const taken = (await listDate(staff, date)).some(
            (r) => r.time === time && r.status !== "cancelled",
          );
          if (!taken) return { date, time, capacity };
        }
        throw new Error(
          `Aucun créneau libre de ${MIN_CAPACITY} à ${MAX_CAPACITY} couverts entre J+${FIRST_DAY_AHEAD} et J+${BOOKING_WINDOW_DAYS}.`,
        );
      }

      async function book({ date, time }: Slot, partySize: number) {
        const response = request.post("/api/reservations", {
          data: {
            date,
            time,
            partySize,
            name: `${tag} API`,
            email: email(),
            phone: "01 99 00 11 22",
          },
        });
        // Kept before awaiting: the cleanup waits for it if the test stops.
        sent.push(response.catch(() => null));
        expect((await response).status(), "réservation par l'API").toBe(201);
      }

      try {
        await provide({
          tag,
          email,
          freeSlot,
          book,
          mine: async (date) =>
            (await listDate(staff, date)).filter((r) => r.name.startsWith(tag)),
        });
      } finally {
        // A reservation still on its way would escape the cleanup.
        let timer: ReturnType<typeof setTimeout> | undefined;
        await Promise.race([
          Promise.all(sent),
          new Promise((resolve) => (timer = setTimeout(resolve, 15_000))),
        ]);
        clearTimeout(timer);
        await cancelAll(staff, tag);
        await staff.dispose();
      }
    },
    // Its own budget: a test that timed out still gets its cleanup.
    { timeout: 60_000 },
  ],
});
