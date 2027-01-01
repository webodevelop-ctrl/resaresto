import { expect, it } from "vitest";
import { parseLogin } from "./validation";

const valid = { email: "lina@example.com", password: "demo1234" };

it("normalizes the email and leaves the password untouched", () => {
  expect(
    parseLogin({ email: " Lina@Example.com ", password: " Demo " }),
  ).toEqual({ email: "lina@example.com", password: " Demo " });
});

it("accepts an email of 254 characters", () => {
  expect(parseLogin({ ...valid, email: "a".repeat(254) })).not.toBeNull();
});

it.each([
  null,
  "text",
  {},
  { ...valid, email: 42 },
  { ...valid, email: "  " },
  { ...valid, email: "a".repeat(255) },
  { ...valid, password: undefined },
  { ...valid, password: "" },
  { ...valid, password: "a".repeat(129) },
])("rejects %j", (body) => {
  expect(parseLogin(body)).toBeNull();
});
