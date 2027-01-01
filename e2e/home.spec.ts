import { devices, expect, test } from "@playwright/test";

test("la page d'accueil s'affiche en français", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Réservez votre table en ligne",
    }),
  ).toBeVisible();
  await expect(page.getByRole("banner")).toContainText("Chez Lina");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});

test("la barre de réservation transmet le choix à /reserver", async ({
  page,
}) => {
  await page.goto("/");
  const bar = page.getByRole("form", { name: "Réserver une table" });
  await bar.getByLabel("Personnes").selectOption("4");
  await bar.getByLabel("Heure").selectOption("19:30");
  const day = await bar.getByLabel("Jour").inputValue();
  await bar.getByRole("button", { name: "Réserver une table" }).click();

  await expect(page).toHaveURL(
    `/reserver?date=${day}&partySize=4&time=19%3A30`,
  );
});

test("les champs de la barre se suivent et montrent le focus", async ({
  page,
}) => {
  await page.goto("/");
  const bar = page.getByRole("form", { name: "Réserver une table" });
  await bar.getByLabel("Jour").focus();
  for (const label of ["Jour", "Personnes", "Heure"]) {
    const field = bar.getByLabel(label);
    await expect(field).toBeFocused();
    await expect(field).toHaveCSS("outline-style", "solid");
    await expect(field).toHaveCSS("outline-width", "3px");
    await page.keyboard.press("Tab");
  }
});

test("le dernier bouton ramène au premier champ de la barre", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#infos [data-booking]").click();
  const day = page.getByLabel("Jour");
  await expect(day).toBeFocused();
  await expect(day).toBeInViewport();
});

test("au-delà de 8 personnes, un lien mène à la page Privatiser", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText("Plus de 8 personnes")).toBeInViewport();
  await page.getByRole("link", { name: "Privatisez le restaurant" }).click();
  await expect(page).toHaveURL("/privatiser");
  await expect(
    page.getByRole("heading", { level: 1, name: "Privatiser le restaurant" }),
  ).toBeVisible();
});

test("une adresse inconnue affiche une page d'erreur en français", async ({
  page,
}) => {
  const response = await page.goto("/adresse-inconnue");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle("Page introuvable | Chez Lina");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /Cette page n’existe\spas\./,
  );
  await page.getByRole("link", { name: "Réserver une table" }).click();
  await expect(
    page.getByRole("form", { name: "Réserver une table" }),
  ).toBeInViewport();
});

test.describe("sur téléphone", () => {
  const { viewport, userAgent, hasTouch, isMobile, deviceScaleFactor } =
    devices["Pixel 7"];
  test.use({ viewport, userAgent, hasTouch, isMobile, deviceScaleFactor });

  test("le bouton collant prend le relais de la barre", async ({ page }) => {
    await page.goto("/");
    // Hidden, the sticky button leaves only the link at the end of the page.
    const links = page.getByRole("link", { name: "Réserver une table" });
    const bar = page.getByRole("form", { name: "Réserver une table" });
    await expect(bar).toBeInViewport();
    await expect(links).toHaveCount(1);

    // Just past the photo, where the bar slides behind the header.
    await page.evaluate(() => {
      const bar = document.querySelector("#reserver")!;
      const { bottom } = bar.getBoundingClientRect();
      window.scrollTo({ top: bottom - 60, behavior: "instant" });
    });
    await expect(links).toHaveCount(2);
    await expect(links.first()).toBeInViewport();

    // At the very end, the last button is behind the header.
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
    );
    await expect(links.first()).toBeInViewport();
    await expect(links).toHaveCount(2);
    await links.first().click();
    await expect(bar).toBeInViewport();
  });
});
