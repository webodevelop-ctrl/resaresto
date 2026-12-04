import { expect, type Page, test } from "@playwright/test";

// The API is simulated, so no reservation is ever written.

const TIMES = [
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
];

async function simulate(page: Page) {
  const state = {
    full: ["12:30"],
    posts: [] as Record<string, unknown>[],
  };
  await page.route("**/api/availability?*", (route) =>
    route.fulfill({
      json: {
        slots: TIMES.map((time) => ({
          time,
          available: !state.full.includes(time),
        })),
      },
    }),
  );
  await page.route("**/api/reservations", (route) => {
    const body = route.request().postDataJSON();
    state.posts.push(body);
    if (state.full.includes(body.time)) {
      return route.fulfill({
        status: 409,
        json: { error: "Ce créneau n'a plus assez de places." },
      });
    }
    return route.fulfill({
      status: 201,
      json: {
        reservation: { ...body, id: 1, note: null },
        emailSent: false,
      },
    });
  });
  return state;
}

async function fill(page: Page) {
  await page.getByLabel("Nom").fill("Paul Roux");
  await page.getByLabel("E-mail").fill("paul@example.com");
  await page.getByLabel("Téléphone", { exact: true }).fill("01 99 00 11 22");
}

const confirm = (page: Page) =>
  page.getByRole("button", { name: "Confirmer la réservation" }).click();

test("créneau rempli entre-temps : la saisie reste, un autre est choisi", async ({
  page,
}) => {
  const state = await simulate(page);
  await page.goto("/reserver");
  await expect(page.getByRole("radio", { name: /12h30/ })).toBeDisabled();
  await page.getByText("20h00", { exact: true }).click();
  await fill(page);

  state.full.push("20:00");
  await confirm(page);
  await expect(
    page.getByRole("alert").filter({ hasText: "plus assez de places" }),
  ).toBeVisible();
  await expect(page.getByRole("radio", { name: /20h00/ })).toBeDisabled();
  await expect(page.getByLabel("Nom")).toHaveValue("Paul Roux");

  await page.getByText("20h30", { exact: true }).click();
  await confirm(page);
  await expect(
    page.getByRole("heading", { name: "Votre table est réservée" }),
  ).toBeFocused();
  await expect(page.getByText("n’a pas pu être envoyé")).toBeVisible();
  expect(state.posts.at(-1)).toMatchObject({ time: "20:30", partySize: 2 });
});

test("rien n'est envoyé tant que la saisie est incomplète", async ({
  page,
}) => {
  const state = await simulate(page);
  await page.goto("/reserver");
  await expect(page.getByRole("radio", { name: "20h00" })).toBeAttached();
  await confirm(page);
  await expect(page.getByText("Choisissez un créneau.")).toBeVisible();

  await page.getByText("20h00", { exact: true }).click();
  await confirm(page);
  await expect(page.getByLabel("Nom")).toBeFocused();
  await expect(page.getByLabel("Nom")).toHaveAccessibleDescription(
    /Saisissez un nom/,
  );
  expect(state.posts).toHaveLength(0);
});

test("sans réponse du serveur, la page invite à appeler avant de réessayer", async ({
  page,
}) => {
  await simulate(page);
  await page.route("**/api/reservations", (route) => route.abort());
  await page.goto("/reserver");
  await page.getByText("20h00", { exact: true }).click();
  await fill(page);
  await confirm(page);
  await expect(page.getByText("peut-être enregistrée")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Confirmer la réservation" }),
  ).toBeFocused();
  await expect(page.getByLabel("Nom")).toHaveValue("Paul Roux");
});

test("à 360 px, pas de défilement horizontal", async ({ page }) => {
  await simulate(page);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/reserver");
  await expect(page.getByRole("radio", { name: "20h00" })).toBeAttached();
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
