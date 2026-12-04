import { expect, type Page, test } from "@playwright/test";

// The API is simulated, so no reservation is ever touched.

const TOKEN = "a".repeat(43);

async function simulate(page: Page) {
  const state = { status: "confirmed", methods: [] as string[] };
  await page.route("**/api/reservations/token/*", (route) => {
    const method = route.request().method();
    state.methods.push(method);
    if (method === "DELETE") state.status = "cancelled";
    return route.fulfill({
      json: {
        reservation: {
          date: "2026-12-04",
          time: "20:00",
          partySize: 2,
          name: "Camille Martin",
          email: "camille@example.com",
          phone: "01 99 00 11 22",
          note: null,
          status: state.status,
        },
        cancellable: state.status === "confirmed",
        ...(method === "DELETE" && { emailSent: true }),
      },
    });
  });
  return state;
}

test("ouvrir le lien n'annule rien, il faut confirmer", async ({ page }) => {
  const state = await simulate(page);
  await page.goto(`/reservation/${TOKEN}`);
  const cancel = page.getByRole("button", { name: "Annuler la réservation" });

  await cancel.click();
  await expect(page.getByRole("button", { name: "Garder" })).toBeFocused();
  await page.getByRole("button", { name: "Garder" }).click();
  await expect(cancel).toBeFocused();
  expect(state.methods).not.toContain("DELETE");

  await cancel.click();
  await page.getByRole("button", { name: "Oui, annuler" }).click();
  await expect(
    page.getByRole("heading", { name: "Réservation annulée" }),
  ).toBeFocused();
  await expect(page.getByText("Un e-mail vous le confirme.")).toBeVisible();
});

// This one reaches the server, which only reads.
test("un lien inconnu est signalé, avec le téléphone", async ({ page }) => {
  await page.goto(`/reservation/${"x".repeat(43)}`);
  await expect(
    page.getByRole("heading", { name: "Réservation introuvable" }),
  ).toBeVisible();
  await expect(
    page.getByRole("main").getByRole("link", { name: "01 99 00 12 34" }),
  ).toBeVisible();
});
