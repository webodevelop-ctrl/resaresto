import { expect, test, type Page } from "@playwright/test";
import { listBookableDays } from "../lib/booking";

// The browser answers for the API: nothing is written to the database.
const reservation = {
  date: listBookableDays()[1],
  time: "20:00",
  partySize: 4,
  name: "Camille Exemple",
  note: null,
  status: "booked",
  cancellable: true,
};
const PATH = `/reservation/${"a".repeat(43)}`;

/** Returns the methods called, in order. */
async function fakeApi(page: Page, initial: object) {
  const methods: string[] = [];
  let current = initial;
  await page.route("**/api/reservations/token/*", (route) => {
    const method = route.request().method();
    methods.push(method);
    if (method === "DELETE") {
      current = { ...current, status: "cancelled", cancellable: false };
    }
    return route.fulfill({ json: current });
  });
  return methods;
}

test("ouvrir le lien n'annule rien, confirmer annule", async ({ page }) => {
  const methods = await fakeApi(page, reservation);
  await page.goto(PATH);
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText("Votre table.");
  await expect(page.getByRole("main")).toContainText("4 personnes");

  const open = page.getByRole("button", { name: "Annuler ma réservation" });
  await open.click();
  await page.getByRole("button", { name: "Non, garder" }).click();
  await expect(open).toBeFocused();
  expect(methods).not.toContain("DELETE");

  await open.click();
  await page.getByRole("button", { name: "Oui, annuler" }).click();
  await expect(title).toHaveText("C'est annulé.");
  await expect(title).toBeFocused();
  expect(methods.filter((method) => method === "DELETE")).toHaveLength(1);

  // The link, used again.
  await page.reload();
  await expect(title).toHaveText("C'est annulé.");
  await expect(open).toBeHidden();
});

test("une réservation passée ne s'annule plus en ligne", async ({ page }) => {
  await fakeApi(page, { ...reservation, cancellable: false });
  await page.goto(PATH);
  await expect(page.getByText(/ne peut plus être annulée/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Annuler/ })).toBeHidden();
});

test("un lien incomplet est expliqué", async ({ page }) => {
  // The real API: a malformed token is refused without reading the database.
  await page.goto("/reservation/abc");
  await expect(
    page.getByText(/ne correspond à aucune réservation/),
  ).toBeVisible();
});
