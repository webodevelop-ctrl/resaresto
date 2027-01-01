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
const TOKEN = "a".repeat(43);

const VERSIONS = [
  {
    lang: "fr",
    path: `/reservation/${TOKEN}`,
    bookingHref: "/reserver",
    pageTitle: "Votre réservation | Chez Lina",
    loading: "Chargement de votre réservation…",
    booked: "Votre table.",
    guests: "4 personnes",
    time: "20h00",
    cancel: "Annuler ma réservation",
    confirm: "Oui, annuler",
    keep: "Non, garder",
    cancelled: "C'est annulé.",
    bookAgain: "Réserver une table",
    notCancellable: /ne peut plus être annulée/,
    errorTitle: /ne s'affiche pas/,
    retry: "Réessayer",
  },
  {
    lang: "en",
    path: `/en/reservation/${TOKEN}`,
    bookingHref: "/en/reserver",
    pageTitle: "Your booking | Chez Lina",
    loading: "Loading your booking…",
    booked: "Your table.",
    guests: "4 guests",
    time: "8:00 pm",
    cancel: "Cancel my booking",
    confirm: "Yes, cancel",
    keep: "No, keep it",
    cancelled: "Cancelled.",
    bookAgain: "Book a table",
    notCancellable: /can no longer be cancelled/,
    errorTitle: /can't show your booking/,
    retry: "Try again",
  },
];

/** Returns the calls received, in order. */
async function fakeApi(page: Page, initial: object) {
  const calls: { method: string; lang: string }[] = [];
  let current = initial;
  await page.route("**/api/reservations/token/*", (route) => {
    const request = route.request();
    const method = request.method();
    calls.push({ method, lang: request.headers()["x-lang"] ?? "fr" });
    if (method === "DELETE") {
      current = { ...current, status: "cancelled", cancellable: false };
    }
    return route.fulfill({ json: current });
  });
  return calls;
}

for (const version of VERSIONS) {
  test.describe(`en ${version.lang}`, () => {
    test("ouvrir le lien n'annule rien, confirmer annule", async ({ page }) => {
      const calls = await fakeApi(page, reservation);
      await page.goto(version.path);
      await expect(page.locator("html")).toHaveAttribute("lang", version.lang);
      await expect(page).toHaveTitle(version.pageTitle);
      const title = page.getByRole("heading", { level: 1 });
      await expect(title).toHaveText(version.booked);
      await expect(page.getByRole("main")).toContainText(version.guests);
      await expect(page.getByRole("main")).toContainText(version.time);

      const open = page.getByRole("button", { name: version.cancel });
      await open.click();
      await page.getByRole("button", { name: version.keep }).click();
      await expect(open).toBeFocused();
      expect(calls.map(({ method }) => method)).not.toContain("DELETE");

      await open.click();
      await page.getByRole("button", { name: version.confirm }).click();
      await expect(title).toHaveText(version.cancelled);
      await expect(title).toBeFocused();
      await expect(
        page.getByRole("main").getByRole("link", { name: version.bookAgain }),
      ).toHaveAttribute("href", version.bookingHref);
      expect(calls.filter(({ method }) => method === "DELETE")).toHaveLength(1);

      // The link, used again.
      await page.reload();
      await expect(title).toHaveText(version.cancelled);
      await expect(open).toBeHidden();

      // The API answers in the language of the page.
      expect(new Set(calls.map(({ lang }) => lang))).toEqual(
        new Set([version.lang]),
      );
    });

    test("une réservation passée ne s'annule plus en ligne", async ({
      page,
    }) => {
      await fakeApi(page, { ...reservation, cancellable: false });
      await page.goto(version.path);
      await expect(page.getByText(version.notCancellable)).toBeVisible();
      await expect(
        page.getByRole("button", { name: version.cancel }),
      ).toBeHidden();
    });

    test("une erreur s'affiche, et se réessaie", async ({ page }) => {
      let answer = () => {};
      const loading = new Promise<void>((resolve) => (answer = resolve));
      let isDown = true;
      await page.route("**/api/reservations/token/*", async (route) => {
        await loading;
        return isDown
          ? route.fulfill({ status: 500, json: { error: "Erreur simulée" } })
          : route.fulfill({ json: reservation });
      });
      await page.goto(version.path);
      await expect(page.getByText(version.loading)).toBeVisible();
      answer();
      await expect(
        page.getByRole("heading", { level: 1, name: version.errorTitle }),
      ).toBeVisible();
      await expect(page.getByText("Erreur simulée")).toBeVisible();

      isDown = false;
      await page.getByRole("button", { name: version.retry }).click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        version.booked,
      );
    });

    test("l'adresse reste secrète", async ({ page }) => {
      await fakeApi(page, reservation);
      await page.goto(version.path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        "noindex, nofollow",
      );
      await expect(page.locator('meta[name="referrer"]')).toHaveAttribute(
        "content",
        "no-referrer",
      );
      await expect(
        page.locator('link[rel="alternate"], link[rel="canonical"]'),
      ).toHaveCount(0);
      await expect(page.locator(`meta[content*="${TOKEN}"]`)).toHaveCount(0);
    });
  });
}

test("l'en-tête change la langue de la réservation, sans rien annuler", async ({
  page,
}) => {
  const calls = await fakeApi(page, reservation);
  const [french, english] = VERSIONS;
  const title = page.getByRole("heading", { level: 1 });
  await page.goto(french.path);
  await expect(title).toHaveText(french.booked);

  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(english.path);
  await expect(title).toHaveText(english.booked);

  await page.getByRole("link", { name: "Français" }).click();
  await expect(page).toHaveURL(french.path);
  await expect(title).toHaveText(french.booked);
  expect(calls.map(({ method }) => method)).not.toContain("DELETE");
});

test("un lien incomplet est expliqué", async ({ page }) => {
  // The real API: a malformed token is refused without reading the database.
  await page.goto("/reservation/abc");
  await expect(
    page.getByText(/ne correspond à aucune réservation/),
  ).toBeVisible();
});
