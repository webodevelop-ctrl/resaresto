import { describe, expect, it } from "vitest";
import { validateNewUser } from "./validation";

const email = "chef@example.com";
const password = "a".repeat(12);

describe("validateNewUser", () => {
  it("normalizes the email and keeps the password as typed", () => {
    expect(
      validateNewUser({
        email: "  Chef@Example.COM ",
        password: " Secret phrase ",
      }),
    ).toEqual({ ok: true, value: { email, password: " Secret phrase " } });
  });

  it.each([12, 128])("accepts a password of %i characters", (length) => {
    expect(validateNewUser({ email, password: "a".repeat(length) }).ok).toBe(
      true,
    );
  });

  it.each([11, 129])("rejects a password of %i characters", (length) => {
    expect(validateNewUser({ email, password: "a".repeat(length) }).ok).toBe(
      false,
    );
  });

  it.each([
    ["no body", null],
    ["an array", []],
    ["a string", "chef"],
    ["a missing email", { password }],
    ["a missing password", { email }],
    ["a numeric email", { email: 42, password }],
    ["a numeric password", { email, password: 123456789012 }],
    ["an email without domain", { email: "chef@", password }],
    ["an email with a null character", { email: "a\u0000@ex.fr", password }],
    ["an email with a space", { email: "ch ef@example.com", password }],
    ["a too long email", { email: `${"a".repeat(250)}@ex.fr`, password }],
  ])("rejects %s", (_label, body) => {
    expect(validateNewUser(body).ok).toBe(false);
  });
});
