import { expect, test, type Page } from "@playwright/test";

async function login(page: Page, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill("demo@example.com");
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
}

test("sans session, l'espace équipe est fermé", async ({ page, request }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL("/login");

  expect((await request.post("/api/users", { data: {} })).status()).toBe(401);
  expect((await request.get("/api/slots")).status()).toBe(401);
  expect(
    (await request.get("/api/reservations?date=2026-01-15")).status(),
  ).toBe(401);
  expect(
    (await request.get("/api/reservations/export?date=2026-01-15")).status(),
  ).toBe(401);
  expect(
    (await request.patch("/api/reservations/1", { data: {} })).status(),
  ).toBe(401);
  expect((await request.patch("/api/slots/1", { data: {} })).status()).toBe(
    401,
  );
});

test("une session falsifiée est refusée", async ({ page, context }) => {
  await context.addCookies([
    {
      name: "session",
      value: "1.9999999999.forged",
      url: "http://localhost:3000",
    },
  ]);
  await page.goto("/dashboard");
  await expect(page).toHaveURL("/login");
});

test("un mauvais mot de passe affiche une erreur", async ({ page }) => {
  await login(page, "mauvais-mot-de-passe");

  await expect(
    page.getByText("E-mail ou mot de passe incorrect."),
  ).toBeVisible();
  await expect(page).toHaveURL("/login");
});

// Needs the demo account: npm run seed.
test("connexion puis déconnexion", async ({ page }) => {
  await login(page, "demo1234");
  await expect(page).toHaveURL("/dashboard");
  await expect(
    page.getByRole("heading", { name: "Service du jour" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page).toHaveURL("/login");
  await page.goto("/dashboard");
  await expect(page).toHaveURL("/login");
});
