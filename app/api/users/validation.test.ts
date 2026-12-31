import { expect, it } from "vitest";
import { validateCreateUser } from "./validation";

const valid = { email: "lina@example.com", password: "demo1234" };

it("accepts a valid body and normalizes the email only", () => {
  expect(
    validateCreateUser({ email: " Lina@Example.com ", password: " Demo1234 " }),
  ).toEqual({
    ok: true,
    data: { email: "lina@example.com", password: " Demo1234 " },
  });
});

it.each([null, undefined, "text", 3, [], {}])(
  "reports both fields for the body %j",
  (body) => {
    expect(validateCreateUser(body)).toEqual({
      ok: false,
      errors: { email: expect.any(String), password: expect.any(String) },
    });
  },
);

it.each([
  ["email", undefined],
  ["email", 42],
  ["email", "lina"],
  ["email", "lina@example"],
  ["email", `${"a".repeat(250)}@example.com`],
  ["password", undefined],
  ["password", 12345678],
  ["password", "1234567"],
  ["password", "a".repeat(129)],
])("rejects %s = %j", (field, value) => {
  expect(validateCreateUser({ ...valid, [field]: value })).toEqual({
    ok: false,
    errors: { [field]: expect.any(String) },
  });
});
