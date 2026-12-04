import { describe, expect, it } from "vitest";
import { validateReservation } from "./validation";

const today = "2026-12-04";
const valid = {
  date: today,
  time: "20:00",
  partySize: 2,
  name: "Camille Martin",
  email: "camille@example.com",
  phone: "06 12 34 56 78",
};
const online = (changes: object) =>
  validateReservation({ ...valid, ...changes }, "online", today);
const phone = (changes: object) =>
  validateReservation({ ...valid, ...changes }, "phone", today);

describe("validateReservation", () => {
  it("trims, normalizes and ignores unknown fields", () => {
    expect(
      online({
        name: " Camille Martin ",
        email: "Camille@Example.com",
        note: "  ",
        source: "phone",
        status: "arrived",
      }),
    ).toEqual({
      ok: true,
      value: { ...valid, note: null, source: "online" },
    });
  });

  it.each([1, 8])("accepts %i people online", (partySize) => {
    expect(online({ partySize }).ok).toBe(true);
  });

  it("invites to call for 9 people online", () => {
    expect(online({ partySize: 9 })).toEqual({
      ok: false,
      error: expect.stringContaining("01 99 00 12 34"),
      field: "partySize",
    });
  });

  it("lets the staff take more than 8 people, without an email", () => {
    const result = phone({ partySize: 12, email: "" });

    expect(result).toMatchObject({
      ok: true,
      value: { partySize: 12, email: null, source: "phone" },
    });
  });

  it("accepts a note of 500 characters with line breaks", () => {
    expect(online({ note: `a\n${"b".repeat(498)}` }).ok).toBe(true);
  });

  it.each([
    ["a closed day", { date: "2026-12-06" }],
    ["an impossible date", { date: "2026-12-32" }],
    ["a malformed time", { time: "20h00" }],
    ["no people", { partySize: 0 }],
    ["half a person", { partySize: 1.5 }],
    ["a text party size", { partySize: "2" }],
    ["no name", { name: " " }],
    ["a long name", { name: "a".repeat(101) }],
    ["a name with a line break", { name: "a\nb" }],
    ["no phone", { phone: "" }],
    ["a phone of 31 characters", { phone: `+${"1".repeat(30)}` }],
    ["a phone with letters", { phone: "call me maybe" }],
    ["no email online", { email: "" }],
    ["a long note", { note: "a".repeat(501) }],
    ["a numeric note", { note: 5 }],
    ["a null character in the note", { note: "a\0b" }],
  ])("rejects %s", (_label, changes) => {
    expect(online(changes).ok).toBe(false);
  });

  it("rejects an invalid email typed by the staff", () => {
    expect(phone({ email: "camille" }).ok).toBe(false);
  });

  it.each([null, [], "text"])("rejects the body %j", (body) => {
    expect(validateReservation(body, "online", today).ok).toBe(false);
  });
});
