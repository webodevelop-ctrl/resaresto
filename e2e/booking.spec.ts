import { type APIRequestContext, expect, type Page } from "@playwright/test";
import { formatDay, formatTime } from "../lib/dashboard/day.ts";
import { type Slot, test } from "./booking-fixtures.ts";

// Nothing is simulated: real reservations, cancelled by the `booking` fixture.
// Needs Mailpit, and SMTP_HOST pointing to it in .env.

const MAILPIT = "http://localhost:8025";
const CONFIRMATION = /^\[Chez Lina\] Votre table du /;
const CANCELLATION = "[Chez Lina] Votre réservation est annulée";

test.describe.configure({ mode: "parallel" });

type Mail = {
  ID: string;
  Subject: string;
  To: { Address: string }[];
};

/** The messages sent to `address`, and to nobody else's are any read. */
async function mailsTo(request: APIRequestContext, address: string) {
  const response = await request.get(`${MAILPIT}/api/v1/search`, {
    params: { query: `to:"${address}"` },
  });
  expect(response.status(), "recherche dans Mailpit").toBe(200);
  const { messages } = (await response.json()) as { messages: Mail[] };
  return messages.filter((mail) =>
    mail.To.some((to) => to.Address === address),
  );
}

/** Waits for the message, checks it is plain text only, returns its text. */
async function readMail(
  request: APIRequestContext,
  address: string,
  subject: string | RegExp,
) {
  const matches = (mail: Mail) =>
    typeof subject === "string"
      ? mail.Subject === subject
      : subject.test(mail.Subject);
  let found: Mail[] = [];
  await expect
    .poll(
      async () => {
        found = (await mailsTo(request, address)).filter(matches);
        return found.length;
      },
      { message: `e-mail « ${subject} » dans Mailpit`, timeout: 15_000 },
    )
    .toBe(1);

  const url = `${MAILPIT}/api/v1/message/${found[0].ID}`;
  const message = await (await request.get(url)).json();
  const headers = await (await request.get(`${url}/headers`)).json();
  expect(headers["Content-Type"]?.[0]).toMatch(/^text\/plain\b/);
  expect(message.HTML).toBe("");
  expect(message.Attachments).toHaveLength(0);
  expect(message.Inline).toHaveLength(0);
  return `${message.Subject}\n${message.Text as string}`;
}

/** Opens the form on that party size and date, once its slots are shown. */
async function chooseDay(page: Page, { date }: Slot, partySize: number) {
  // Rendered by the browser only: once there, the form answers to the user.
  await expect(page.getByRole("group", { name: "Midi" })).toBeVisible();
  await page
    .getByRole("group", { name: "Personnes" })
    .getByText(String(partySize), { exact: true })
    .click();
  await page.getByLabel("Date", { exact: true }).fill(date);
  await expect(page.getByText(formatDay(date), { exact: true })).toBeVisible();
  await expect(page.getByRole("group", { name: "Soir" })).toBeVisible();
}

const slotRadio = (page: Page, { time }: Slot) =>
  page.getByRole("radio", { name: new RegExp(`^${formatTime(time)}`) });

const slotLabel = (page: Page, slot: Slot) =>
  page.locator("label").filter({ has: slotRadio(page, slot) });

test("réserver depuis l'accueil puis annuler par le lien de l'e-mail", async ({
  page,
  request,
  baseURL,
  booking,
}) => {
  test.slow();
  const slot = await booking.freeSlot();
  const name = `${booking.tag} Parcours`;
  const note = `Note secrète ${booking.tag}`;
  const email = booking.email();
  const statuses = async () =>
    (await booking.mine(slot.date)).map((r) => r.status);
  const roomForEight = async () => {
    const response = await request.get(
      `/api/availability?date=${slot.date}&partySize=8`,
    );
    const { slots } = await response.json();
    return slots.find((s: { time: string }) => s.time === slot.time).available;
  };

  await test.step("réserver depuis l'accueil", async () => {
    expect(await roomForEight()).toBe(true);
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Principale" })
      .getByRole("link", { name: "Réserver une table" })
      .click();
    await page.waitForURL("**/reserver");

    await chooseDay(page, slot, 8);
    await slotLabel(page, slot).click();
    await expect(slotRadio(page, slot)).toBeChecked();
    await page.getByLabel("Nom").fill(name);
    await page.getByLabel("E-mail").fill(email);
    await page.getByLabel("Téléphone", { exact: true }).fill("01 99 00 11 22");
    await page.getByLabel("Note (facultative)").fill(note);
    await page
      .getByRole("button", { name: "Confirmer la réservation" })
      .click();

    await expect(
      page.getByRole("heading", { name: "Votre table est réservée" }),
    ).toBeVisible({ timeout: 15_000 });
    const summary = page.getByRole("main").getByRole("definition");
    await expect(summary).toHaveText([
      formatDay(slot.date),
      formatTime(slot.time),
      "8",
      name,
      email,
      "01 99 00 11 22",
      note,
    ]);
    await expect(
      page.getByText("Un e-mail de confirmation vous est envoyé"),
    ).toBeVisible();
    expect(await statuses()).toEqual(["confirmed"]);
    expect(await roomForEight()).toBe(false);
  });

  const link =
    await test.step("l'e-mail de confirmation : texte seul, sans nom ni note", async () => {
      const text = await readMail(request, email, CONFIRMATION);
      expect(text).not.toContain(booking.tag);
      expect(text).not.toContain("Note secrète");
      const found = text.match(/https?:\/\/\S+\/reservation\/[\w-]{43}/)?.[0];
      expect(found, "lien d'annulation").toBeDefined();
      expect(new URL(found!).origin).toBe(new URL(baseURL!).origin);
      return found!;
    });

  const main = page.getByRole("main");
  const cancel = page.getByRole("button", { name: "Annuler la réservation" });
  const keep = page.getByRole("button", { name: "Garder" });
  const confirm = page.getByRole("button", { name: "Oui, annuler" });
  const cancelledTitle = page.getByRole("heading", {
    name: "Réservation annulée",
  });
  const deletions: string[] = [];
  page.on("request", (sent) => {
    if (sent.method() === "DELETE") deletions.push(sent.url());
  });

  await test.step("ouvrir et recharger le lien n'annule rien", async () => {
    await page.goto(link);
    await expect(
      page.getByRole("heading", { name: "Votre réservation" }),
    ).toBeVisible();
    await expect(main).toContainText(name);
    await expect(cancel).toBeVisible();
    await page.reload();
    await expect(cancel).toBeVisible();
    expect(await statuses()).toEqual(["confirmed"]);
  });

  await test.step("« Garder » n'annule pas", async () => {
    await cancel.click();
    await expect(confirm).toBeVisible();
    await keep.click();
    await expect(cancel).toBeVisible();
    await expect(confirm).toBeHidden();
    expect(deletions).toHaveLength(0);
    expect(await statuses()).toEqual(["confirmed"]);
    const subjects = (await mailsTo(request, email)).map((m) => m.Subject);
    expect(subjects).not.toContain(CANCELLATION);
  });

  await test.step("« Oui, annuler » annule", async () => {
    await cancel.click();
    await confirm.click();
    await expect(cancelledTitle).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Un e-mail vous le confirme.")).toBeVisible();
    expect(await statuses()).toEqual(["cancelled"]);
  });

  await test.step("l'e-mail d'annulation arrive", async () => {
    const text = await readMail(request, email, CANCELLATION);
    expect(text).toContain(`à ${formatTime(slot.time)}`);
    expect(text).not.toContain(booking.tag);
    expect(text).not.toContain("Note secrète");
  });

  await test.step("le lien rouvert : annulée, sans bouton", async () => {
    await page.goto(link);
    await expect(cancelledTitle).toBeVisible();
    await expect(
      page.getByText("Cette réservation est annulée."),
    ).toBeVisible();
    await expect(main.getByRole("button")).toHaveCount(0);
  });

  await test.step("les places sont libérées", async () => {
    expect(await roomForEight()).toBe(true);
    await page.goto("/reserver");
    await chooseDay(page, slot, 8);
    await expect(slotRadio(page, slot)).toBeEnabled();
    await expect(slotLabel(page, slot)).not.toContainText("Complet");
  });
});

test("un créneau plein est affiché « Complet » et ne se choisit pas", async ({
  page,
  booking,
}) => {
  const slot = await booking.freeSlot();
  await booking.book(slot, 8);
  await booking.book(slot, slot.capacity - 8);

  await page.goto("/reserver");
  // For a single person: not a seat is left.
  await chooseDay(page, slot, 1);

  await expect(slotRadio(page, slot)).toBeDisabled();
  await expect(slotLabel(page, slot)).toContainText("Complet");
  // A visitor who clicks it anyway selects nothing.
  await slotLabel(page, slot).click({ force: true });
  await expect(slotRadio(page, slot)).not.toBeChecked();
});

// The unit tests replace PostgreSQL: only here do the count and the lock run.
test("une adresse e-mail ne garde que 3 réservations à venir", async ({
  request,
  booking,
}) => {
  const slot = await booking.freeSlot();
  const email = booking.email();
  // Its own address, so as not to use up the hourly quota of this machine:
  // with no proxy in development, the header is taken as sent.
  const ip = `test-${booking.tag}`;
  const send = () =>
    request.post("/api/reservations", {
      headers: { "X-Forwarded-For": ip },
      data: {
        date: slot.date,
        time: slot.time,
        partySize: 1,
        name: `${booking.tag} Limite`,
        email,
        phone: "01 99 00 11 22",
      },
    });

  // All at once: the lock on the address must make them queue.
  const responses = await Promise.all([send(), send(), send(), send(), send()]);

  expect(responses.map((r) => r.status()).sort()).toEqual([
    201, 201, 201, 429, 429,
  ]);
  expect(await booking.mine(slot.date)).toHaveLength(3);
});
