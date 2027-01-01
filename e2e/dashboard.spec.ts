import { devices, expect, test, type Page } from "@playwright/test";
import { findOpenDay } from "../lib/service";
import { isOpenDay, today } from "../lib/dates";

// These tests need the demo account (npm run seed) but never write to the
// database: the browser answers for the API.
const date = findOpenDay(today(), 1);

type FakeReservation = {
  id: number;
  date: string;
  time: string;
  partySize: number;
  name: string;
  phone: string;
  email: string | null;
  note: string | null;
  status: string;
  createdAt: string;
};

function buildReservation(
  overrides: Partial<FakeReservation>,
): FakeReservation {
  return {
    id: 1,
    date,
    time: "20:00",
    partySize: 4,
    name: "Camille Exemple",
    phone: "01 99 00 00 01",
    email: null,
    note: null,
    status: "booked",
    createdAt: "2027-01-12T22:30:00Z",
    ...overrides,
  };
}

async function fakeApi(page: Page) {
  const times = "12:00 12:30 13:00 13:30 19:30 20:00 20:30 21:00".split(" ");
  const slots = times.map((time, index) => ({
    id: index + 1,
    time,
    capacity: 10,
  }));
  const reservations = [
    buildReservation({}),
    buildReservation({ id: 2, partySize: 9, name: "Sacha", time: "20:30" }),
  ];

  await page.route("**/api/slots", (route) => route.fulfill({ json: slots }));
  await page.route("**/api/slots/*", (route) => {
    const id = Number(route.request().url().split("/").pop());
    const slot = slots.find((item) => item.id === id)!;
    Object.assign(slot, route.request().postDataJSON());
    return route.fulfill({ json: slot });
  });
  await page.route(/\/api\/reservations(\?|$)/, (route) => {
    if (route.request().method() !== "POST") {
      return route.fulfill({ json: reservations });
    }
    const added = buildReservation({
      ...route.request().postDataJSON(),
      id: reservations.length + 1,
    });
    reservations.push(added);
    return route.fulfill({ status: 201, json: added });
  });
  await page.route("**/api/reservations/*", (route) => {
    const id = Number(route.request().url().split("/").pop());
    const reservation = reservations.find((item) => item.id === id)!;
    Object.assign(reservation, route.request().postDataJSON());
    return route.fulfill({ json: reservation });
  });
  return { slots, reservations };
}

async function openDashboard(page: Page) {
  await page.request.post("/api/auth", {
    data: { email: "demo@example.com", password: "demo1234" },
  });
  const fake = await fakeApi(page);
  // The page loads its data once interactive: an earlier click would be lost.
  const interactive = page.waitForRequest("**/api/slots");
  await page.goto(`/dashboard?date=${date}&service=dinner`);
  await interactive;
  return fake;
}

async function openSlot(page: Page, name: string) {
  const slot = page.getByRole("button", { name });
  await expect(slot).toBeVisible();
  if ((await slot.getAttribute("aria-expanded")) === "false") {
    await slot.click();
  }
}

test("marquer une arrivée, corriger, puis annuler avec confirmation", async ({
  page,
}) => {
  await openDashboard(page);
  await expect(page.getByRole("button", { name: "20h00" })).toContainText(
    "4 / 10 couverts",
  );
  await openSlot(page, "20h00");
  const row = page.getByRole("listitem").filter({ hasText: "Camille Exemple" });
  const arrived = row.getByRole("button", { name: "Arrivé" });

  await arrived.click();
  await expect(arrived).toHaveAttribute("aria-pressed", "true");
  await expect(row.getByRole("button", { name: "Annuler" })).toHaveCount(0);
  await arrived.click();
  await expect(arrived).toHaveAttribute("aria-pressed", "false");

  await row.getByRole("button", { name: "Annuler" }).click();
  await expect(row.getByRole("button", { name: "Non, garder" })).toBeFocused();
  await row.getByRole("button", { name: "Non, garder" }).click();
  await expect(row.getByRole("button", { name: "Annuler" })).toBeFocused();
  await row.getByRole("button", { name: "Annuler" }).click();
  await row.getByRole("button", { name: "Oui, annuler" }).click();
  await expect(row.getByText("Annulée")).toBeVisible();
  await expect(page.getByRole("button", { name: "20h00" })).toContainText(
    "0 / 10 couverts",
  );
});

test("une nouvelle réservation apparaît sans recharger", async ({ page }) => {
  const { reservations } = await openDashboard(page);
  const slot = page.getByRole("button", { name: "21h00" });
  await expect(page.getByRole("button", { name: "20h30" })).toContainText(
    "9 / 10 couverts",
  );

  reservations.push(buildReservation({ id: 9, time: "21:00", partySize: 3 }));

  await expect(slot).toContainText("3 / 10 couverts", { timeout: 5000 });
});

test("laissée ouverte à midi, la page passe au soir une seule fois", async ({
  page,
}) => {
  test.skip(!isOpenDay(today()), "Fermé aujourd'hui.");
  await page.setViewportSize({ width: 390, height: 844 });
  // Early afternoon in Paris, in winter as in summer.
  await page.clock.install({ time: new Date(`${today()}T12:00:00Z`) });
  await openDashboard(page);
  await page.goto("/dashboard?service=lunch");
  await expect(page.getByRole("button", { name: "12h30" })).toBeVisible();

  await page.clock.fastForward("05:00:00");
  await expect(page.getByRole("button", { name: "20h00" })).toBeVisible();

  await page.getByRole("button", { name: /^Midi/ }).click();
  await page.clock.fastForward("00:10");
  await expect(page.getByRole("button", { name: "12h30" })).toBeVisible();
});

test("ajouter une réservation par téléphone, dans la limite des places", async ({
  page,
}) => {
  await openDashboard(page);
  await page.getByRole("button", { name: "Ajouter une réservation" }).click();
  const dialog = page.getByRole("dialog", { name: "Ajouter une réservation" });
  await expect(dialog.getByLabel("Jour")).toHaveValue(date);
  await expect(
    dialog.getByRole("option", { name: "20h30 · 1 place" }),
  ).toBeDisabled();

  await dialog.getByLabel("Heure").selectOption("20:00");
  await dialog.getByLabel("Personnes").fill("7");
  await dialog.getByLabel("Nom").fill("Lou Exemple");
  await dialog.getByLabel("Téléphone").fill("01 99 00 00 03");
  await dialog.getByRole("button", { name: /Enregistrer/ }).click();
  await expect(
    dialog.getByText("Il ne reste que 6 places à 20h00."),
  ).toBeVisible();
  await expect(dialog.getByLabel("Nom")).toHaveValue("Lou Exemple");

  await dialog.getByLabel("Personnes").fill("6");
  await dialog.getByRole("button", { name: /Enregistrer/ }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(/Réservation ajoutée : Lou/)).toBeVisible();
  await expect(page.getByRole("button", { name: "20h00" })).toContainText(
    "Complet",
  );
});

test("exporter en CSV les réservations du jour affiché", async ({ page }) => {
  await openDashboard(page);
  const downloading = page.waitForEvent("download");
  await page.getByRole("link", { name: "Exporter en CSV" }).click();

  expect((await downloading).suggestedFilename()).toBe(
    `reservations-${date}.csv`,
  );
});

test("régler la capacité d'un créneau", async ({ page }) => {
  const { slots } = await openDashboard(page);
  await page.getByRole("link", { name: "Créneaux" }).click();
  await expect(page).toHaveURL("/dashboard/creneaux");

  const input = page.getByLabel("20h00, nombre de couverts");
  await expect(page.getByRole("button", { name: /Enregistrer/ })).toHaveCount(
    0,
  );
  await input.fill("12");
  await page
    .getByRole("button", { name: "Un couvert de plus à 20h00" })
    .click();
  await page.getByRole("button", { name: "Enregistrer 1 créneau" }).click();

  await expect(page.getByText("Capacités enregistrées.")).toBeVisible();
  expect(slots.map(({ capacity }) => capacity)).toEqual([
    10, 10, 10, 10, 10, 13, 10, 10,
  ]);

  await input.fill("abc");
  await expect(page.getByText("Saisissez un nombre de 0 à 999.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Enregistrer/ }),
  ).toBeDisabled();
});

test("sans session, les créneaux renvoient à la connexion", async ({
  page,
}) => {
  await page.goto("/dashboard/creneaux");
  await expect(page).toHaveURL("/login");
});

test.describe("sur téléphone", () => {
  const { viewport, userAgent, hasTouch, isMobile, deviceScaleFactor } =
    devices["Pixel 7"];
  test.use({ viewport, userAgent, hasTouch, isMobile, deviceScaleFactor });

  test("un service à la fois, et le menu", async ({ page }) => {
    await openDashboard(page);
    await expect(page.getByRole("button", { name: "20h00" })).toBeVisible();
    await expect(page.getByRole("button", { name: "12h30" })).toBeHidden();
    await page.getByRole("button", { name: /^Midi/ }).click();
    await expect(page.getByRole("button", { name: "12h30" })).toBeVisible();
    await expect(page.getByRole("button", { name: "20h00" })).toBeHidden();

    await expect(page.getByRole("link", { name: "Créneaux" })).toBeHidden();
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("link", { name: "Créneaux" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Créneaux" }),
    ).toBeVisible();
  });
});
