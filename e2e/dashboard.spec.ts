import { expect, type Page, test } from "@playwright/test";
import { isoWeekday } from "../lib/reservations/dates.ts";

// Only the sign-in reaches the server, and it writes nothing. Reservations,
// slots and users are simulated, so the demo data is never touched.
// Needs `npm run seed` and SESSION_SECRET in .env.

// A Friday.
const NOW = new Date("2026-12-04T12:00:00+01:00");
const TODAY = "2026-12-04";
const TIMES = [
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
];

type Reservation = {
  id: number;
  date: string;
  time: string;
  partySize: number;
  name: string;
  phone: string;
  email: null;
  note: null;
  source: "phone";
  status: string;
};

const booking = (
  id: number,
  time: string,
  partySize: number,
  name: string,
): Reservation => ({
  id,
  date: TODAY,
  time,
  partySize,
  name,
  phone: "01 99 00 56 78",
  email: null,
  note: null,
  source: "phone",
  status: "confirmed",
});

async function simulate(page: Page) {
  const state = {
    reservations: [
      booking(1, "12:30", 10, "Table Complète"),
      booking(2, "20:00", 4, "Camille Martin"),
    ],
    slots: [2, 3, 4, 5, 6].flatMap((weekday, day) =>
      TIMES.map((time, index) => ({
        id: day * 8 + index + 1,
        weekday,
        time,
        capacity: 10,
      })),
    ),
    users: [{ id: 1, email: "demo@example.com" }],
    offline: false,
    writes: [] as { method: string; path: string; body: unknown }[],
  };

  await page.route(/\/api\/(reservations|slots|users)/, async (route) => {
    if (state.offline) return route.abort();
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    const body = method === "GET" ? null : request.postDataJSON();
    if (method !== "GET") {
      state.writes.push({ method, path: url.pathname, body });
    }

    if (url.pathname === "/api/slots") {
      for (const update of body?.slots ?? []) {
        state.slots.find((s) => s.id === update.id)!.capacity = update.capacity;
      }
      return route.fulfill({ json: { slots: state.slots } });
    }
    if (url.pathname === "/api/users") {
      if (method === "GET") {
        return route.fulfill({ json: { users: state.users } });
      }
      state.users.push({ id: 2, email: body.email });
      return route.fulfill({ status: 201, json: { user: state.users[1] } });
    }
    if (method === "PATCH") {
      const id = Number(url.pathname.split("/").pop());
      const found = state.reservations.find((r) => r.id === id)!;
      found.status = body.status;
      return route.fulfill({ json: { reservation: found } });
    }
    if (method === "POST") {
      const created = { ...booking(3, "", 0, ""), ...body };
      state.reservations.push(created);
      return route.fulfill({ status: 201, json: { reservation: created } });
    }
    const date = url.searchParams.get("date");
    return route.fulfill({
      json: { reservations: state.reservations.filter((r) => r.date === date) },
    });
  });

  return state;
}

async function signIn(page: Page) {
  await page.clock.install({ time: NOW });
  await page.goto("/login");
  await page.getByLabel("E-mail").fill("demo@example.com");
  await page.getByLabel("Mot de passe").fill("demo1234");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL("**/dashboard");
}

const slot = (page: Page, time: string) =>
  page.getByRole("region", { name: time, exact: true });

test("un mauvais mot de passe est signalé", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill("demo@example.com");
  await page.getByLabel("Mot de passe").fill("mauvais-mot-de-passe");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "E-mail ou mot de passe incorrect.",
  );
});

test("arrivé, correction et annulation confirmée", async ({ page }) => {
  const state = await simulate(page);
  expect(isoWeekday(TODAY)).toBe(5);
  await signIn(page);
  const dinner = slot(page, "20h00");
  await expect(dinner).toContainText("4 / 10 couverts");

  await dinner.getByRole("button", { name: "Arrivé : Camille Martin" }).click();
  await expect(page.getByText("Camille Martin : arrivée notée.")).toBeVisible();
  await expect(dinner.getByRole("listitem")).toBeFocused();

  await dinner
    .getByRole("button", { name: "Remettre en confirmée : Camille Martin" })
    .click();
  await dinner
    .getByRole("button", { name: "Annuler : Camille Martin" })
    .click();
  // Nothing is sent before the confirmation.
  expect(state.writes).toHaveLength(2);
  await dinner.getByRole("button", { name: "Oui, annuler" }).click();
  await expect(dinner).toContainText("0 / 10 couverts");
  expect(state.writes.at(-1)?.body).toEqual({ status: "cancelled" });
});

test("saisie par téléphone : créneau complet refusé", async ({ page }) => {
  const state = await simulate(page);
  await signIn(page);
  await page.getByRole("button", { name: "Nouvelle réservation" }).click();

  await expect(page.getByRole("radio", { name: /12h30/ })).toBeDisabled();
  await page.getByText("20h00", { exact: true }).first().click();
  await page.getByLabel("Nom").fill("Paul Roux");
  await page.getByLabel("Téléphone", { exact: true }).fill("01 99 00 11 22");
  // The slot fills up while the staff is typing.
  state.reservations.push(booking(9, "20:00", 5, "Autre Client"));
  await page
    .getByRole("button", { name: "Enregistrer la réservation" })
    .click();
  await expect(page.getByText("Il ne reste que 1 place")).toBeVisible();
  await expect(page.getByLabel("Nom")).toHaveValue("Paul Roux");
  expect(state.writes).toHaveLength(0);

  await page.getByLabel("Couverts").fill("1");
  await page.getByText("20h00", { exact: true }).first().click();
  await page
    .getByRole("button", { name: "Enregistrer la réservation" })
    .click();
  await expect(page.getByText("Réservation enregistrée")).toBeVisible();
  await expect(slot(page, "20h00")).toContainText("Paul Roux");
});

test("le service se met à jour seul et signale la connexion perdue", async ({
  page,
}) => {
  const state = await simulate(page);
  await signIn(page);
  await expect(slot(page, "20h00")).toContainText("Camille Martin");

  state.reservations.push(booking(5, "21:00", 2, "En Ligne"));
  await page.clock.runFor(10_000);
  await expect(slot(page, "21h00")).toContainText("En Ligne");

  state.offline = true;
  await page.clock.runFor(10_000);
  await expect(page.getByText("Connexion perdue.")).toBeVisible();
  await expect(slot(page, "21h00")).toContainText("En Ligne");
  state.offline = false;
  await page.clock.runFor(10_000);
  await expect(page.getByText("Connexion perdue.")).toBeHidden();
});

test("après minuit, l'écran passe au nouveau jour", async ({ page }) => {
  await simulate(page);
  await signIn(page);
  await page.clock.fastForward("12:01:00");
  await expect(
    page.getByRole("heading", { level: 1, name: "Samedi 5 décembre" }),
  ).toBeVisible();
});

test("capacités et équipe, sans défilement horizontal à 360 px", async ({
  page,
}) => {
  const state = await simulate(page);
  await page.setViewportSize({ width: 360, height: 740 });
  await signIn(page);
  const overflow = () =>
    page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
  await expect(slot(page, "20h00")).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(0);

  await page.getByText("Équipe", { exact: true }).click();
  await page.getByLabel("E-mail").fill("collegue@example.com");
  await page.getByLabel("Mot de passe initial").fill("un-mot-de-passe");
  await page.getByRole("button", { name: "Ajouter au personnel" }).click();
  await expect(
    page.getByRole("listitem").filter({ hasText: "collegue@example.com" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Créneaux" }).click();
  await page.getByLabel("Mardi 20h00, couverts").fill("14");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText("Capacités enregistrées.")).toBeVisible();
  expect(state.writes.at(-1)?.body).toEqual({
    slots: [{ id: 6, capacity: 14 }],
  });
  expect(await overflow()).toBeLessThanOrEqual(0);
});
