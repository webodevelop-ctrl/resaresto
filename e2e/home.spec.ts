import { expect, test } from "@playwright/test";

test("l'accueil affiche la carte, les horaires, l'adresse et le téléphone", async ({
  page,
}) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Chez Lina" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "La carte" })).toBeAttached();
  await expect(page.getByText("Steak-frites")).toBeAttached();
  await expect(
    page.locator("#infos").getByText("Du mardi au samedi", { exact: true }),
  ).toBeAttached();
  await expect(page.getByRole("main").locator("address")).toContainText(
    "12 rue de l’Exemple",
  );
  await expect(
    page
      .locator("#infos")
      .getByRole("link", { name: "01 99 00 12 34", exact: true }),
  ).toHaveAttribute("href", "tel:+33199001234");
  await expect(page.getByRole("link", { name: "Itinéraire" })).toBeAttached();
});

test("sur téléphone, « Réserver » et « Appeler » restent à portée et rien ne déborde", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");

  const bar = page.getByRole("navigation", { name: "Réserver ou appeler" });
  await expect(
    bar.getByRole("link", { name: "Réserver une table" }),
  ).toBeInViewport();
  await expect(bar.getByRole("link", { name: "Appeler" })).toHaveAttribute(
    "href",
    "tel:+33199001234",
  );

  // At the bottom, the closing block's button takes over from the bar.
  await page.evaluate(() =>
    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: "instant",
    }),
  );
  await expect(bar).toBeHidden();
  const reserve = page.getByRole("link", { name: "Réserver une table" });
  await expect(reserve).toHaveCount(1);
  await expect(reserve).toHaveAttribute("href", "/reserver");
  await expect(reserve).toBeInViewport();

  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("une adresse inconnue affiche une page en français avec une issue", async ({
  page,
}) => {
  const response = await page.goto("/page-inconnue");

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { level: 1, name: "Page introuvable" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Retour à l’accueil" }),
  ).toHaveAttribute("href", "/");
});
