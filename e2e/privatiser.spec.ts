import { expect, test } from "@playwright/test";

const PAGES = [
  {
    lang: "fr",
    path: "/privatiser",
    title: "Privatiser le restaurant | Chez Lina",
    heading: "Privatiser le restaurant",
    call: "Appeler le 01 99 00 12 34",
    book: "Réserver une table",
    bookingHref: "/reserver",
    home: "/",
  },
  {
    lang: "en",
    path: "/en/privatiser",
    title: "Hire the whole restaurant | Chez Lina",
    heading: "Hire the whole restaurant",
    call: "Call 01 99 00 12 34",
    book: "Book a table",
    bookingHref: "/en/reserver",
    home: "/en",
  },
];

for (const { lang, path, title, heading, call, book, ...links } of PAGES) {
  for (const [device, viewport] of [
    ["grand écran", { width: 1440, height: 900 }],
    ["téléphone", { width: 360, height: 740 }],
  ] as const) {
    test(`${path} propose d'appeler et de réserver (${device})`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);

      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page).toHaveTitle(title);
      await expect(
        page.getByRole("heading", { level: 1, name: heading }),
      ).toBeVisible();
      await expect(page.getByRole("link", { name: call })).toHaveAttribute(
        "href",
        "tel:+33199001234",
      );
      await expect(
        page.getByRole("link", { name: "Chez Lina" }),
      ).toHaveAttribute("href", links.home);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);

      // Only one of the two buttons shows: header, or bottom of the phone.
      const booking = page.getByRole("link", { name: book });
      await expect(booking).toHaveAttribute("href", links.bookingHref);
      await booking.click();
      await expect(page).toHaveURL(/\/reserver$/);
    });
  }
}

test("la page Privatiser passe d'une langue à l'autre", async ({ page }) => {
  await page.goto("/privatiser");
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/en/privatiser");

  await page.getByRole("link", { name: "Français" }).click();
  await expect(page).toHaveURL("/privatiser");
});

test("chaque page Privatiser signale l'autre langue aux moteurs de recherche", async ({
  page,
}) => {
  for (const { path } of PAGES) {
    await page.goto(path);
    for (const [lang, end] of [
      ["fr", /:\d+\/privatiser$/],
      ["en", /\/en\/privatiser$/],
    ] as const) {
      await expect(
        page.locator(`link[rel="alternate"][hreflang="${lang}"]`),
      ).toHaveAttribute("href", end);
    }
  }
});
