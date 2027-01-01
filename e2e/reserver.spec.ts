import { expect, test, type Page } from "@playwright/test";
import { formatLongDay, listBookableDays } from "../lib/booking";
import type { Lang } from "../lib/i18n";

// The browser answers for the API: nothing is written to the database.
const [, date, otherDate] = listBookableDays();
const TIMES = "12:00 12:30 13:00 13:30 19:30 20:00 20:30 21:00".split(" ");

/** Every slot has 10 seats, except those given. The object can change later. */
async function fakeAvailability(page: Page, seats: Record<string, number>) {
  await page.route("**/api/availability?*", (route) =>
    route.fulfill({
      json: TIMES.map((time) => ({ time, remaining: seats[time] ?? 10 })),
    }),
  );
}

const LABELS = {
  fr: { name: "Nom", email: "E-mail", phone: "Téléphone" },
  en: { name: "Name", email: "Email", phone: "Phone" },
};

async function fillContact(page: Page, lang: Lang = "fr") {
  const labels = LABELS[lang];
  await page.getByLabel(labels.name).fill("Camille Exemple");
  await page.getByLabel(labels.email).fill("camille@example.com");
  await page.getByLabel(labels.phone).fill("01 99 00 00 01");
}

const submit = (page: Page, name = "Réserver une table") =>
  page.getByRole("button", { name }).click();

const JOURNEYS = [
  {
    lang: "fr",
    path: "/reserver",
    day: "Jour",
    partySize: "Personnes",
    chosen: /^19h30 10 places$/,
    tooSmall: /^20h00 2 places$/,
    full: "20h30 Complet",
    book: "Réserver une table",
    booked: /C'est\sréservé\./,
    party: "4 personnes",
    email: "Vous allez recevoir un e-mail, avec un lien",
    again: "Réserver une autre table",
    home: { name: "Retour à l'accueil", path: "/" },
  },
  {
    lang: "en",
    path: "/en/reserver",
    day: "Day",
    partySize: "Guests",
    chosen: /^7:30 pm 10 left$/,
    tooSmall: /^8:00 pm 2 left$/,
    full: "8:30 pm Full",
    book: "Book a table",
    booked: /It's\sbooked\./,
    party: "4 guests",
    email: "You will receive an email in French, with a link",
    again: "Book another table",
    home: { name: "Back to the home page", path: "/en" },
  },
] as const;

for (const journey of JOURNEYS) {
  const { lang, path } = journey;

  test(`${path} : le choix de l'accueil est repris, puis la table est réservée`, async ({
    page,
  }) => {
    await fakeAvailability(page, { "20:00": 2, "20:30": 0 });
    let sent: unknown;
    let sentLang: string | undefined;
    await page.route("**/api/reservations", (route) => {
      sent = route.request().postDataJSON();
      sentLang = route.request().headers()["x-lang"];
      return route.fulfill({
        status: 201,
        json: { id: 1, status: "booked", ...(sent as object) },
      });
    });
    await page.goto(`${path}?date=${date}&partySize=4&time=19:30`);

    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.getByLabel(journey.day)).toHaveValue(date);
    await expect(page.getByLabel(journey.partySize)).toHaveValue("4");
    await expect(
      page.getByRole("radio", { name: journey.chosen }),
    ).toBeChecked();
    await expect(
      page.getByRole("radio", { name: journey.tooSmall }),
    ).toBeDisabled();
    await expect(
      page.getByRole("radio", { name: journey.full, exact: true }),
    ).toBeDisabled();

    await fillContact(page, lang);
    await submit(page, journey.book);

    const title = page.getByRole("heading", { level: 1 });
    await expect(title).toHaveText(journey.booked);
    await expect(title).toBeFocused();
    await expect(page.getByRole("heading", { level: 2 })).toContainText(
      formatLongDay(date, lang),
    );
    const main = page.getByRole("main");
    await expect(main).toContainText(journey.party);
    await expect(main).toContainText("Camille Exemple");
    await expect(main).toContainText(journey.email);
    await expect(
      main.getByRole("link", { name: journey.again }),
    ).toHaveAttribute("href", path);
    await expect(
      main.getByRole("link", { name: journey.home.name }),
    ).toHaveAttribute("href", journey.home.path);
    // Changing language would lose the confirmation.
    await expect(
      page.getByRole("link", { name: /^(English|Français)$/ }),
    ).toHaveCount(0);
    expect(sent).toEqual({
      date,
      time: "19:30",
      partySize: 4,
      name: "Camille Exemple",
      email: "camille@example.com",
      phone: "01 99 00 00 01",
      note: "",
    });
    // French is the default of the API.
    expect(sentLang).toBe(lang === "en" ? "en" : undefined);
  });
}

test("la barre de l'accueil anglais mène au formulaire anglais", async ({
  page,
}) => {
  await fakeAvailability(page, {});
  await page.goto("/en");
  const bar = page.getByRole("form", { name: "Book a table" });
  await bar.getByLabel("Day").selectOption(date);
  await bar.getByLabel("Guests").selectOption("3");
  await bar.getByLabel("Time").selectOption("12:30");
  await bar.getByRole("button", { name: "Book a table" }).click();

  await expect(page).toHaveURL(
    `/en/reserver?date=${date}&partySize=3&time=12%3A30`,
  );
  await expect(page).toHaveTitle("Book a table | Chez Lina");
  await expect(page.getByLabel("Day")).toHaveValue(date);
  await expect(page.getByLabel("Guests")).toHaveValue("3");
  await expect(
    page.getByRole("radio", { name: "12:30 pm 10 left" }),
  ).toBeChecked();
});

test("le formulaire change de langue et signale l'autre version", async ({
  page,
}) => {
  await fakeAvailability(page, {});
  await page.goto("/reserver");
  await expect(
    page.locator('link[rel="alternate"][hreflang="en"]'),
  ).toHaveAttribute("href", /\/en\/reserver$/);
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/en/reserver");
  await expect(
    page.locator('link[rel="alternate"][hreflang="fr"]'),
  ).toHaveAttribute("href", /:\d+\/reserver$/);
  await page.getByRole("link", { name: "Français" }).click();
  await expect(page).toHaveURL("/reserver");
});

test("en anglais, les aides et les erreurs restent en anglais", async ({
  page,
}) => {
  const seats: Record<string, number> = { "20:00": 1 };
  await fakeAvailability(page, seats);
  const error = "Enter a valid email address.";
  await page.route("**/api/reservations", (route) =>
    route.fulfill({ status: 400, json: { error, fields: { email: error } } }),
  );
  await page.goto(`/en/reserver?date=${date}&partySize=2&time=20:00`);
  await expect(
    page.getByText("Not enough seats left at 8:00 pm for 2 guests."),
  ).toBeVisible();

  await page.getByText("7:30").click();
  await submit(page, "Book a table");
  await expect(page.getByLabel("Email")).toBeFocused();
  await expect(page.getByLabel("Email")).toHaveAccessibleDescription(error);

  for (const time of TIMES) seats[time] = 0;
  await page.getByLabel("Day").selectOption(otherDate);
  await expect(
    page.getByText("Not enough seats left that day for 2 guests."),
  ).toBeVisible();
});

test.describe("sur un petit téléphone", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  for (const path of ["/reserver", "/en/reserver"]) {
    test(`les heures de ${path} tiennent dans leur bloc`, async ({ page }) => {
      await fakeAvailability(page, {});
      await page.goto(path);
      const blocks = page.locator("label:has(input[type=radio])");
      await expect(blocks).toHaveCount(TIMES.length);
      for (const block of await blocks.all()) {
        // On one line.
        const time = await block.locator("> span").first().boundingBox();
        expect(time!.height).toBeLessThan(40);
      }
    });
  }
});

test("un créneau rempli entre-temps garde la saisie", async ({ page }) => {
  const seats: Record<string, number> = {};
  await fakeAvailability(page, seats);
  const error = "Ce créneau est complet. Choisissez-en un autre.";
  await page.route("**/api/reservations", (route) => {
    seats["20:00"] = 0;
    return route.fulfill({
      status: 409,
      json: { error, fields: { time: error } },
    });
  });
  await page.goto(`/reserver?date=${date}&partySize=2&time=20:00`);
  await expect(page.getByRole("radio", { name: /20h00/ })).toBeEnabled();
  await fillContact(page);
  await submit(page);

  await expect(page.getByText(error)).toBeVisible();
  await expect(page.getByRole("radio", { name: /20h00/ })).toBeDisabled();
  await expect(page.getByRole("radio", { name: /12h00/ })).toBeFocused();
  await expect(page.getByLabel("Nom")).toHaveValue("Camille Exemple");

  await page.getByText("20h30").click();
  await expect(page.getByRole("radio", { name: /20h30/ })).toBeChecked();
  await expect(page.getByText(error)).toBeHidden();
});

test("une saisie invalide est signalée par le serveur", async ({ page }) => {
  await fakeAvailability(page, {});
  await page.goto(`/reserver?date=${date}&partySize=2&time=20:00`);
  await expect(page.getByRole("radio", { name: /20h00/ })).toBeChecked();
  // The real API: without a name, nothing is saved.
  await submit(page);

  await expect(page.getByLabel("Nom")).toBeFocused();
  await expect(page.getByLabel("E-mail")).toHaveAccessibleDescription(
    "Saisissez une adresse e-mail valide.",
  );
});

test("les places suivent le jour et se rechargent après une panne", async ({
  page,
}) => {
  let isDown = true;
  await page.route("**/api/availability?*", (route) => {
    if (isDown) return route.fulfill({ status: 500, json: null });
    const isFull = route.request().url().endsWith(date);
    return route.fulfill({
      json: TIMES.map((time) => ({ time, remaining: isFull ? 0 : 10 })),
    });
  });
  await page.goto(`/reserver?date=${date}&partySize=2&time=20:00`);
  await expect(page.getByText(/n'ont pas pu être affichées/)).toBeVisible();

  isDown = false;
  await page.getByRole("button", { name: "Réessayer" }).click();
  await expect(page.getByText(/Choisissez un autre jour/)).toBeVisible();

  await page.getByLabel("Jour").selectOption(otherDate);
  await expect(page.getByRole("radio", { name: /20h00/ })).toBeChecked();
});
