import { expect, test } from "@playwright/test";

for (const [device, viewport] of [
  ["grand écran", { width: 1440, height: 900 }],
  ["téléphone", { width: 360, height: 740 }],
] as const) {
  test(`la page Privatiser propose d'appeler et de réserver (${device})`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/privatiser");

    await expect(
      page.getByRole("heading", { level: 1, name: "Privatiser le restaurant" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Appeler le 01 99 00 12 34" }),
    ).toHaveAttribute("href", "tel:+33199001234");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    // Only one of the two buttons shows: header, or bottom of the phone.
    await page.getByRole("link", { name: "Réserver une table" }).click();
    await expect(page).toHaveURL("/reserver");
  });
}
