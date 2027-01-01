import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  parseReservationId,
  parseStatus,
  validateReservation,
} from "./validation";

const valid = {
  date: "2026-01-15",
  time: "20:00",
  partySize: 4,
  name: "Camille",
  email: "camille@example.com",
  phone: "01 99 00 00 00",
  note: "Près de la fenêtre",
};
const client = { isTeam: false };
const english = { isTeam: false, lang: "en" } as const;
const team = { isTeam: true };

beforeEach(() => {
  // Thursday January 15th in Paris, still the 14th in UTC.
  vi.useFakeTimers({ now: new Date("2026-01-14T23:30:00Z") });
});
afterEach(() => {
  vi.useRealTimers();
});

function errorFields(changes: object, options = client) {
  const result = validateReservation({ ...valid, ...changes }, options);
  return result.ok ? [] : Object.keys(result.errors);
}

describe("validateReservation", () => {
  it("accepts and normalizes a valid body", () => {
    expect(
      validateReservation(
        { ...valid, name: " Camille ", email: "Camille@Example.com" },
        client,
      ),
    ).toEqual({ ok: true, data: valid });
  });

  it.each([undefined, null, "  "])("stores the note %j as null", (note) => {
    expect(validateReservation({ ...valid, note }, client)).toMatchObject({
      ok: true,
      data: { note: null },
    });
  });

  it.each(["+44 20 7946 0000", "01.99.00.00.01"])(
    "keeps the phone %s as it was typed",
    (phone) => {
      expect(validateReservation({ ...valid, phone }, client)).toMatchObject({
        ok: true,
        data: { phone },
      });
    },
  );

  it("refuses an incomplete phone from the team too", () => {
    expect(errorFields({ phone: "01 99 00 12" }, team)).toEqual(["phone"]);
  });

  it("reports every required field", () => {
    const fields = ["date", "time", "partySize", "name", "email", "phone"];
    const result = validateReservation(null, client);

    expect(result.ok).toBe(false);
    expect(Object.keys(result.ok ? {} : result.errors)).toEqual(fields);
  });

  it.each([
    ["today", "2026-01-15"],
    ["a Saturday", "2026-01-17"],
    ["a Tuesday", "2026-01-20"],
    ["the last open day of the window", "2026-03-14"],
  ])("accepts %s", (_label, date) => {
    expect(errorFields({ date })).toEqual([]);
  });

  it.each([
    ["yesterday", "2026-01-14"],
    ["a Sunday", "2026-01-18"],
    ["a Monday", "2026-01-19"],
    ["today + 61 days", "2026-03-17"],
    ["a day that does not exist", "2026-02-30"],
    ["another format", "15/01/2026"],
  ])("rejects %s, for the team too", (_label, date) => {
    expect(errorFields({ date })).toEqual(["date"]);
    expect(errorFields({ date }, team)).toEqual(["date"]);
  });

  it("accepts today + 60 days when it is an open day", () => {
    vi.setSystemTime(new Date("2026-01-16T12:00:00Z"));

    expect(errorFields({ date: "2026-03-17" })).toEqual([]);
    expect(errorFields({ date: "2026-03-18" })).toEqual(["date"]);
  });

  it.each([1, 8])("accepts %d people online", (partySize) => {
    expect(errorFields({ partySize })).toEqual([]);
  });

  it.each([0, 9, 2.5, "4"])("rejects %j people online", (partySize) => {
    expect(errorFields({ partySize })).toEqual(["partySize"]);
  });

  it("lets the team exceed 8 people and leave the email out", () => {
    expect(errorFields({ partySize: 9, email: "" }, team)).toEqual([]);
    expect(errorFields({ email: undefined }, team)).toEqual([]);
    expect(errorFields({ partySize: 0 }, team)).toEqual(["partySize"]);
    expect(errorFields({ email: "camille" }, team)).toEqual(["email"]);
  });

  it.each([
    ["time", 20],
    ["name", " "],
    ["name", "a".repeat(61)],
    ["name", "Camille\nVotre carte est refusée"],
    ["name", "Camille\rExemple"],
    ["name", "Camille\u2028Exemple"],
    ["name", "Gagné : https://evil.example/x"],
    ["name", "Voir evil.example"],
    ["name", "Voir www.evil.example"],
    ["name", "Voir t.co/abc"],
    ["email", ""],
    ["phone", "appelez-moi"],
    ["phone", "123"],
    ["phone", "01 99 00 12"],
    ["phone", "020 7946 0000"],
    ["note", 3],
    ["note", "a".repeat(501)],
  ])("rejects %s = %j", (field, value) => {
    expect(errorFields({ [field]: value })).toEqual([field]);
  });
});

describe("the messages", () => {
  const phone = "01 99 00 12 34";

  it.each([
    [
      "date",
      "2026-02-30",
      "Choisissez une date valide.",
      "Choose a valid date.",
    ],
    ["date", "2026-01-14", "Cette date est passée.", "This date has passed."],
    [
      "date",
      "2026-03-17",
      "Les réservations ouvrent 60 jours à l'avance.",
      "Bookings open 60 days in advance.",
    ],
    [
      "date",
      "2026-01-18",
      "Le restaurant est fermé le dimanche et le lundi.",
      "The restaurant is closed on Sundays and Mondays.",
    ],
    ["time", "", "Choisissez un créneau.", "Choose a time."],
    [
      "partySize",
      0,
      "Indiquez le nombre de personnes.",
      "Enter the number of guests.",
    ],
    [
      "partySize",
      9,
      `Au-delà de 8 personnes, appelez-nous au ${phone}.`,
      `For more than 8 guests, please call us on ${phone}.`,
    ],
    [
      "name",
      "",
      "Saisissez un nom de 60 caractères au plus.",
      "Enter a name of up to 60 characters.",
    ],
    [
      "name",
      "Voir evil.example",
      "Saisissez un nom sur une ligne, sans adresse web.",
      "Enter a name on one line, without a web address.",
    ],
    [
      "email",
      "",
      "Saisissez une adresse e-mail valide.",
      "Enter a valid email address.",
    ],
    [
      "phone",
      "",
      "Saisissez un numéro de téléphone complet, avec l'indicatif s'il est étranger.",
      "Enter a full phone number, with the country code if it isn't French.",
    ],
    [
      "note",
      "a".repeat(501),
      "La note est limitée à 500 caractères.",
      "Notes are limited to 500 characters.",
    ],
  ])(
    "explains %s = %j in both languages",
    (field, value, french, inEnglish) => {
      const body = { ...valid, [field]: value };

      expect(validateReservation(body, client)).toEqual({
        ok: false,
        errors: { [field]: french },
      });
      expect(validateReservation(body, english)).toEqual({
        ok: false,
        errors: { [field]: inEnglish },
      });
    },
  );

  it("keeps the limit of the team in French", () => {
    expect(validateReservation({ ...valid, partySize: 1000 }, team)).toEqual({
      ok: false,
      errors: { partySize: "Le maximum est de 999 personnes." },
    });
  });

  it("keeps the language out of the data", () => {
    expect(validateReservation(valid, english)).toEqual({
      ok: true,
      data: valid,
    });
  });
});

it.each([
  "Jean-François d'Été",
  "M. Dupont",
  "M.Dupont",
  "J.-P. Martin",
  "Camille / Dominique",
  "Nguyễn Thị Ánh",
  "李小龙",
  "a".repeat(60),
])("accepts the name %j", (name) => {
  expect(errorFields({ name })).toEqual([]);
});

it("reads a reservation id", () => {
  expect(parseReservationId("12")).toBe(12);
  expect(parseReservationId("0")).toBeNull();
  expect(parseReservationId("abc")).toBeNull();
});

it("reads a status", () => {
  expect(parseStatus({ status: "no_show" })).toBe("no_show");
  expect(parseStatus({ status: "lost" })).toBeNull();
  expect(parseStatus(null)).toBeNull();
});
