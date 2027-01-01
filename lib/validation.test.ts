import { expect, it } from "vitest";
import { parseEmail, parseText, toFields } from "./validation";

it("reads fields from objects only", () => {
  expect(toFields({ a: 1 })).toEqual({ a: 1 });
  expect(toFields(null)).toEqual({});
  expect(toFields("text")).toEqual({});
});

it("trims a text", () => {
  expect(parseText(" Lina ", 4)).toBe("Lina");
});

it.each([undefined, 3, "", "  ", "abcde", "a\0b"])(
  "rejects the text %j",
  (value) => {
    expect(parseText(value, 4)).toBeNull();
  },
);

it("normalizes an email", () => {
  expect(parseEmail(" Lina@Example.com ")).toBe("lina@example.com");
});

it("accepts an email of 254 characters, not one more", () => {
  expect(parseEmail(`${"a".repeat(242)}@example.com`)).not.toBeNull();
  expect(parseEmail(`${"a".repeat(243)}@example.com`)).toBeNull();
});

it.each([undefined, "lina", "lina@example", "a b@example.com"])(
  "rejects the email %j",
  (value) => {
    expect(parseEmail(value)).toBeNull();
  },
);
