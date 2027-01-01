import { expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

it("verifies only the right password", async () => {
  const hash = await hashPassword("mot-de-passe");

  expect(hash).not.toContain("mot-de-passe");
  expect(await verifyPassword("mot-de-passe", hash)).toBe(true);
  expect(await verifyPassword("autre-passe", hash)).toBe(false);
});

it("tells apart passwords that only differ by case", async () => {
  const hash = await hashPassword("Mot-de-passe");

  expect(await verifyPassword("mot-de-passe", hash)).toBe(false);
});

it("salts each hash", async () => {
  expect(await hashPassword("identique")).not.toBe(
    await hashPassword("identique"),
  );
});

it("rejects a malformed hash", async () => {
  expect(await verifyPassword("mot-de-passe", "invalid")).toBe(false);
});
