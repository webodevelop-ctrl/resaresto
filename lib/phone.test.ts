import { expect, it } from "vitest";
import { toE164 } from "./phone";

it.each([
  "01 99 00 00 01",
  "0199000001",
  "01.99.00.00.01",
  "01-99-00-00-01",
  "+33 1 99 00 00 01",
  "+33199000001",
  "0033 1 99 00 00 01",
  "+33 (0)1 99 00 00 01",
  "+33 01 99 00 00 01",
  "(01) 99 00 00 01",
])("reads %s as a French number", (phone) => {
  expect(toE164(phone)).toBe("+33199000001");
});

it.each([
  ["+44 20 7946 0000", "+442079460000"],
  ["0044 20 7946 0000", "+442079460000"],
  ["+44 (0)20 7946 0000", "+442079460000"],
  ["+1 (202) 555-0100", "+12025550100"],
])("keeps the country code of %s", (phone, expected) => {
  expect(toE164(phone)).toBe(expected);
});

it.each([
  ["8 digits", "01 99 00 12"],
  ["9 digits", "01 99 00 12 3"],
  ["11 digits", "01 99 00 12 345"],
  ["no leading zero", "1 99 00 00 01"],
  ["an incomplete +33", "+33 1 99 00 12"],
  ["a +33 that is too long", "+33 1 99 00 00 012"],
  ["a foreign number without its country code", "020 7946 0000"],
  ["a country code that starts with 0", "+0 199 000 001"],
  ["more than 15 digits", "+44 1234 5678 9012 34"],
  ["text", "appelez-moi"],
  ["nothing", ""],
])("returns null for %s", (_label, phone) => {
  expect(toE164(phone)).toBeNull();
});
