import { devices, expect, test } from "@playwright/test";

test("l'accueil existe en anglais", async ({ page }) => {
  await page.goto("/en");

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle("Chez Lina, a neighbourhood bistro in Paris");
  await expect(
    page.getByRole("heading", { level: 1, name: "Book your table online" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: "The menu" }),
  ).toBeAttached();
  await expect(page.getByLabel("Time")).toContainText("8:00 pm");
});

test("l'en-tête fait passer d'une langue à l'autre", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await page.getByRole("link", { name: "Français" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});

test("chaque accueil signale l'autre langue aux moteurs de recherche", async ({
  page,
}) => {
  for (const path of ["/", "/en"]) {
    await page.goto(path);
    for (const [lang, end] of [
      ["fr", /:\d+\/?$/],
      ["en", /\/en$/],
    ] as const) {
      await expect(
        page.locator(`link[rel="alternate"][hreflang="${lang}"]`),
      ).toHaveAttribute("href", end);
    }
  }
});

test("la page 404 est complète sans JavaScript, et en français", async ({
  request,
}) => {
  for (const path of ["/adresse-inconnue", "/en/adresse-inconnue"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
    const html = await response.text();
    expect(html).toContain('<html lang="fr"');
    expect(html).toContain("<h1");
  }
});

// To update when /reserver and /privatiser are translated.
test("une page pas encore traduite mène à la page française", async ({
  page,
}) => {
  await page.goto("/en");
  const bar = page.getByRole("form", { name: "Book a table" });
  await bar.getByLabel("Guests").selectOption("4");
  await bar.getByLabel("Time").selectOption("19:30");
  const day = await bar.getByLabel("Day").inputValue();
  await bar.getByRole("button", { name: "Book a table" }).click();
  await expect(page).toHaveURL(
    `/reserver?date=${day}&partySize=4&time=19%3A30`,
  );

  await page.goto("/en");
  await page.getByRole("link", { name: "Hire the whole restaurant" }).click();
  await expect(page).toHaveURL("/privatiser");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});

test.describe("sur téléphone", () => {
  const { userAgent, hasTouch, isMobile, deviceScaleFactor } =
    devices["Pixel 7"];
  test.use({
    viewport: { width: 360, height: 740 },
    userAgent,
    hasTouch,
    isMobile,
    deviceScaleFactor,
  });

  for (const path of ["/", "/en"]) {
    test(`l'en-tête de ${path} tient dans la largeur`, async ({ page }) => {
      await page.goto(path);
      const nav = page.getByRole("banner").getByRole("navigation");
      for (const link of await nav.getByRole("link").all()) {
        await expect(link).toBeInViewport({ ratio: 1 });
        // On one line.
        expect((await link.boundingBox())!.height).toBeLessThan(50);
      }
    });
  }
});
