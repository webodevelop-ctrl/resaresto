import type { APIRequestContext, Page } from "@playwright/test";
import { formatDay, formatLongDay, formatTime } from "../lib/booking";
import { expect, test, type Bookings } from "./booking-fixture";

// Nothing is faked here: the real API, the database and the emails in Mailpit.
// Each test has its own time of day, so that two of them never share a slot.
const MAILPIT = process.env.MAILPIT_URL ?? "http://localhost:8025";
const NAME = "Camille Exemple";
const PHONE = "01 99 00 00 01";

test.describe.configure({ timeout: 60_000 });

/** Waits for the email with this subject, then returns its text. */
async function readEmail(
  request: APIRequestContext,
  email: string,
  subject: string,
): Promise<string> {
  let id = "";
  await expect
    .poll(
      async () => {
        const response = await request.get(`${MAILPIT}/api/v1/search`, {
          params: { query: `to:"${email}"` },
        });
        const { messages } = (await response.json()) as {
          messages: { ID: string; Subject: string }[];
        };
        id = messages.find((message) => message.Subject === subject)?.ID ?? "";
        return messages.map((message) => message.Subject);
      },
      { message: `e-mail pour ${email}`, timeout: 15_000 },
    )
    .toContain(subject);
  const response = await request.get(`${MAILPIT}/api/v1/message/${id}`);
  const { Text } = (await response.json()) as { Text: string };
  return Text;
}

/**
 * On /reserver. Waits for the seat count, which only the browser loads: the
 * radio is already checked in the server's HTML, and a click before React is
 * ready sends the form natively, which books nothing.
 */
async function fillContact(page: Page, email: string, time: string) {
  await expect(
    page.getByRole("radio", {
      name: new RegExp(`${formatTime(time)} \\d+ places?`),
    }),
  ).toBeChecked();
  await page.getByLabel("Nom").fill(NAME);
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Téléphone").fill(PHONE);
}

/** The journey of a customer, from the home page to the cancelled table. */
async function bookThenCancel(
  page: Page,
  request: APIRequestContext,
  bookings: Bookings,
  time: string,
) {
  const partySize = 3;
  const date = await bookings.findFreeDay([time]);
  const before = await bookings.seatsLeft(date, time);
  expect(before).toBeGreaterThanOrEqual(partySize);

  await page.goto("/");
  const bar = page.getByRole("form", { name: "Réserver une table" });
  await bar.getByLabel("Jour").selectOption(date);
  await bar.getByLabel("Personnes").selectOption(String(partySize));
  await bar.getByLabel("Heure").selectOption(time);
  await bar.getByRole("button", { name: "Réserver une table" }).click();

  await expect(page).toHaveURL(
    `/reserver?date=${date}&partySize=${partySize}&time=${encodeURIComponent(time)}`,
  );
  await expect(page.getByLabel("Jour")).toHaveValue(date);
  await expect(page.getByLabel("Jour")).toContainText(formatDay(date));
  await expect(page.getByLabel("Personnes")).toHaveValue(String(partySize));
  await fillContact(page, bookings.email, time);
  await page.getByRole("button", { name: "Réserver une table" }).click();

  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText(/C'est\sréservé\./);
  const main = page.getByRole("main");
  const when = page.getByRole("heading", { level: 2 });
  const day = formatLongDay(date);
  const hour = formatTime(time);
  // The day and the time are two lines, with non-breaking spaces.
  await expect(when).toHaveText(
    new RegExp(`${day.replaceAll(" ", "\\s")}\\s*à\\s${hour}`),
  );
  await expect(main).toContainText(`Une table pour ${partySize} personnes.`);
  await expect(main).toContainText(NAME);
  await expect(main).toContainText(bookings.email);
  await expect(main).toContainText(PHONE);
  expect(await bookings.seatsLeft(date, time)).toBe(before - partySize);

  const text = await readEmail(
    request,
    bookings.email,
    `[Chez Lina] Votre table du ${day} à ${hour}`,
  );
  expect(text).toContain(`Bonjour ${NAME},`);
  expect(text).toContain(
    `Votre table est réservée : ${day} à ${hour}, pour ${partySize} personnes.`,
  );
  const link = text.match(/https?:\/\/\S+\/reservation\/[\w-]+/)?.[0];
  expect(link, "lien d'annulation dans l'e-mail").toBeTruthy();
  // A link to another site would leave the application under test.
  expect(new URL(link!).origin).toBe(new URL(page.url()).origin);

  await page.goto(link!);
  await expect(title).toHaveText("Votre table.");
  const open = page.getByRole("button", { name: "Annuler ma réservation" });
  await expect(open).toBeVisible();
  await expect(main).toContainText(NAME);
  await expect(page.locator("body")).not.toContainText(bookings.email);
  await expect(page.locator("body")).not.toContainText(PHONE);
  expect(await bookings.seatsLeft(date, time)).toBe(before - partySize);

  await open.click();
  await page.getByRole("button", { name: "Oui, annuler" }).click();
  await expect(title).toHaveText("C'est annulé.");
  expect(await bookings.seatsLeft(date, time)).toBe(before);

  const cancellation = await readEmail(
    request,
    bookings.email,
    "[Chez Lina] Votre réservation est annulée",
  );
  expect(cancellation).toContain(
    `Votre réservation est annulée : ${day} à ${hour}, pour ${partySize} personnes.`,
  );

  // The link, used again.
  await page.reload();
  await expect(title).toHaveText("C'est annulé.");
  await expect(main.getByRole("button")).toHaveCount(0);
}

test("réserver depuis l'accueil, puis annuler par le lien de l'e-mail", async ({
  page,
  request,
  bookings,
}) => {
  await bookThenCancel(page, request, bookings, "20:30");
});

test("double clic sur « Réserver une table » : une seule réservation", async ({
  page,
  bookings,
}) => {
  const time = "13:00";
  const date = await bookings.findFreeDay([time]);
  let posts = 0;
  page.on("request", (sent) => {
    if (sent.method() === "POST" && sent.url().endsWith("/api/reservations")) {
      posts += 1;
    }
  });
  await page.goto(`/reserver?date=${date}&partySize=2&time=${time}`);
  await fillContact(page, bookings.email, time);
  await page.getByRole("button", { name: "Réserver une table" }).dblclick();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /C'est\sréservé\./,
  );
  expect(posts).toBe(1);
  expect(await bookings.listActive()).toHaveLength(1);
});

test("créneau plein, la page affiche Complet", async ({ page, bookings }) => {
  const full = "21:00";
  const other = "19:30";
  const date = await bookings.findFreeDay([full, other]);
  let left = await bookings.seatsLeft(date, full);
  expect(left).toBeGreaterThan(0);
  while (left > 0) {
    // 8 people at most per public booking.
    await bookings.book({ date, time: full, partySize: Math.min(8, left) });
    left = await bookings.seatsLeft(date, full);
  }

  // Even one person no longer fits.
  await page.goto(`/reserver?date=${date}&partySize=1&time=${full}`);

  const fullTime = page.getByRole("radio", { name: "21h00 Complet" });
  await expect(fullTime).toBeDisabled();
  await expect(fullTime).not.toBeChecked();
  const otherTime = page.getByRole("radio", { name: /19h30/ });
  await expect(otherTime).toBeEnabled();
  await page.getByText("19h30").click();
  await expect(otherTime).toBeChecked();
});

test("« Arrivé » avant le jour venu : le client peut encore annuler", async ({
  page,
  request,
  bookings,
}) => {
  const time = "20:00";
  const date = await bookings.findFreeDay([time]);
  await bookings.book({ date, time, partySize: 2 });
  const [{ id }] = await bookings.listActive();
  const text = await readEmail(
    request,
    bookings.email,
    `[Chez Lina] Votre table du ${formatLongDay(date)} à ${formatTime(time)}`,
  );
  const link = text.match(/\/reservation\/[\w-]+/)?.[0];
  expect(link, "lien d'annulation dans l'e-mail").toBeTruthy();

  // Only this context is the team's: the page stays the customer's.
  const login = await request.post("/api/auth", {
    data: { email: "demo@example.com", password: "demo1234" },
  });
  expect(login.status()).toBe(204);
  const setStatus = (status: string) =>
    request.patch(`/api/reservations/${id}`, { data: { status } });

  try {
    // The call behind the "Arrivé" button of the dashboard.
    const response = await setStatus("arrived");
    expect
      .soft(response.ok(), "« Arrivé » accepté avant le jour venu")
      .toBe(false);

    await page.goto(link!);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Votre table.",
    );
    await expect
      .soft(page.getByText(/ne peut plus être annulée en ligne/))
      .toBeHidden();
    await expect(
      page.getByRole("button", { name: "Annuler ma réservation" }),
    ).toBeVisible();
  } finally {
    // An arrived customer cannot be cancelled: the cleanup would fail.
    expect((await setStatus("booked")).status()).toBe(200);
  }
});

test.describe("sur téléphone", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });

  test("réserver depuis l'accueil, puis annuler par le lien de l'e-mail", async ({
    page,
    request,
    bookings,
  }) => {
    await bookThenCancel(page, request, bookings, "12:30");
  });
});
