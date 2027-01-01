import { expect, test } from "@playwright/test";

test("la page 404 anglaise est complète sans JavaScript", async ({
  request,
}) => {
  for (const path of ["/en/adresse-inconnue", "/en/a/b?c=1"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
    const html = await response.text();
    expect(html).toContain('<html lang="en"');
    expect(html).toContain("<title>Page not found | Chez Lina</title>");
    expect(html).toMatch(/<meta name="robots" content="noindex"/);
    expect(html).toMatch(/<h1[^>]*>This page doesn/);
  }
});

test("la page 404 anglaise mène à la réservation en anglais", async ({
  page,
}) => {
  await page.goto("/en/adresse-inconnue");
  await expect(page).toHaveURL("/en/adresse-inconnue");
  await expect(
    page.getByRole("heading", { level: 1, name: "This page doesn’t exist." }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Back to the home page" }),
  ).toHaveAttribute("href", "/en");

  await page.getByRole("link", { name: "Book a table" }).click();
  await expect(page).toHaveURL("/en#booking-date");
  await expect(page.getByLabel("Day")).toBeInViewport();
});

test("la page 404 française mène à la réservation en français", async ({
  page,
}) => {
  const response = await page.goto("/adresse-inconnue");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle("Page introuvable | Chez Lina");
  await expect(
    page.getByRole("link", { name: "Retour à l’accueil" }),
  ).toHaveAttribute("href", "/");

  await page.getByRole("link", { name: "Réserver une table" }).click();
  await expect(page).toHaveURL("/#booking-date");
});
