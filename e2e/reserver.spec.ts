import { expect, test, type Page } from "@playwright/test";
import { formatLongDay, listBookableDays } from "../lib/booking";

// The browser answers for the API: nothing is written to the database.
const [, date, otherDate] = listBookableDays();
const TIMES = "12:00 12:30 13:00 13:30 19:30 20:00 20:30 21:00".split(" ");

/** Every slot has 10 seats, except those given. The object can change later. */
async function fakeAvailability(page: Page, seats: Record<string, number>) {
  await page.route("**/api/availability?*", (route) =>
    route.fulfill({
      json: TIMES.map((time) => ({ time, remaining: seats[time] ?? 10 })),
    }),
  );
}

async function fillContact(page: Page) {
  await page.getByLabel("Nom").fill("Camille Exemple");
  await page.getByLabel("E-mail").fill("camille@example.com");
  await page.getByLabel("Téléphone").fill("01 99 00 00 01");
}

const submit = (page: Page) =>
  page.getByRole("button", { name: "Réserver une table" }).click();

test("le choix de l'accueil est repris, puis la table est réservée", async ({
  page,
}) => {
  await fakeAvailability(page, { "20:00": 2, "20:30": 0 });
  let sent: unknown;
  await page.route("**/api/reservations", (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({
      status: 201,
      json: { id: 1, status: "booked", ...(sent as object) },
    });
  });
  await page.goto(`/reserver?date=${date}&partySize=4&time=19:30`);

  await expect(page.getByLabel("Jour")).toHaveValue(date);
  await expect(page.getByLabel("Personnes")).toHaveValue("4");
  await expect(page.getByRole("radio", { name: /19h30/ })).toBeChecked();
  await expect(page.getByRole("radio", { name: /20h00/ })).toBeDisabled();
  await expect(
    page.getByRole("radio", { name: "20h30 Complet" }),
  ).toBeDisabled();

  await fillContact(page);
  await submit(page);

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /C'est\sréservé\./,
  );
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect(page.getByRole("heading", { level: 2 })).toContainText(
    formatLongDay(date),
  );
  await expect(page.getByRole("main")).toContainText("4 personnes");
  await expect(page.getByRole("main")).toContainText("Camille Exemple");
  expect(sent).toEqual({
    date,
    time: "19:30",
    partySize: 4,
    name: "Camille Exemple",
    email: "camille@example.com",
    phone: "01 99 00 00 01",
    note: "",
  });
});

test("un créneau rempli entre-temps garde la saisie", async ({ page }) => {
  const seats: Record<string, number> = {};
  await fakeAvailability(page, seats);
  const error = "Ce créneau est complet. Choisissez-en un autre.";
  await page.route("**/api/reservations", (route) => {
    seats["20:00"] = 0;
    return route.fulfill({
      status: 409,
      json: { error, fields: { time: error } },
    });
  });
  await page.goto(`/reserver?date=${date}&partySize=2&time=20:00`);
  await expect(page.getByRole("radio", { name: /20h00/ })).toBeEnabled();
  await fillContact(page);
  await submit(page);

  await expect(page.getByText(error)).toBeVisible();
  await expect(page.getByRole("radio", { name: /20h00/ })).toBeDisabled();
  await expect(page.getByRole("radio", { name: /12h00/ })).toBeFocused();
  await expect(page.getByLabel("Nom")).toHaveValue("Camille Exemple");

  await page.getByText("20h30").click();
  await expect(page.getByRole("radio", { name: /20h30/ })).toBeChecked();
  await expect(page.getByText(error)).toBeHidden();
});

test("une saisie invalide est signalée par le serveur", async ({ page }) => {
  await fakeAvailability(page, {});
  await page.goto(`/reserver?date=${date}&partySize=2&time=20:00`);
  await expect(page.getByRole("radio", { name: /20h00/ })).toBeChecked();
  // The real API: without a name, nothing is saved.
  await submit(page);

  await expect(page.getByLabel("Nom")).toBeFocused();
  await expect(page.getByLabel("E-mail")).toHaveAccessibleDescription(
    "Saisissez une adresse e-mail valide.",
  );
});

test("les places suivent le jour et se rechargent après une panne", async ({
  page,
}) => {
  let isDown = true;
  await page.route("**/api/availability?*", (route) => {
    if (isDown) return route.fulfill({ status: 500, json: null });
    const isFull = route.request().url().endsWith(date);
    return route.fulfill({
      json: TIMES.map((time) => ({ time, remaining: isFull ? 0 : 10 })),
    });
  });
  await page.goto(`/reserver?date=${date}&partySize=2&time=20:00`);
  await expect(page.getByText(/n'ont pas pu être affichées/)).toBeVisible();

  isDown = false;
  await page.getByRole("button", { name: "Réessayer" }).click();
  await expect(page.getByText(/Choisissez un autre jour/)).toBeVisible();

  await page.getByLabel("Jour").selectOption(otherDate);
  await expect(page.getByRole("radio", { name: /20h00/ })).toBeChecked();
});
