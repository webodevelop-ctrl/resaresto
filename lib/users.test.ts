import { beforeEach, expect, it, vi } from "vitest";
import { EmailTakenError, findCredentials, insertUser } from "./users";

const query = vi.hoisted(() => vi.fn());
vi.mock("./db", () => ({ getPool: () => ({ query }) }));

const input = { email: "lina@example.com", passwordHash: "hash" };

// Braces matter: Vitest runs a function returned here as a cleanup.
beforeEach(() => {
  query.mockReset();
});

it("returns the inserted user, with values sent as parameters", async () => {
  const user = { id: 1, email: input.email, createdAt: new Date() };
  query.mockResolvedValue({ rows: [user] });

  expect(await insertUser(input)).toEqual(user);
  expect(query).toHaveBeenCalledWith(expect.any(String), [
    input.email,
    input.passwordHash,
  ]);
});

it("reports a duplicate email", async () => {
  query.mockRejectedValue(Object.assign(new Error(), { code: "23505" }));

  await expect(insertUser(input)).rejects.toBeInstanceOf(EmailTakenError);
});

it("lets other database errors through", async () => {
  query.mockRejectedValue(new Error("connection lost"));

  await expect(insertUser(input)).rejects.toThrow("connection lost");
});

it("finds credentials by email", async () => {
  const credentials = { id: 1, passwordHash: "hash" };
  query.mockResolvedValue({ rows: [credentials] });

  expect(await findCredentials(input.email)).toEqual(credentials);
  expect(query).toHaveBeenCalledWith(expect.any(String), [input.email]);
});

it("returns null for an unknown email", async () => {
  query.mockResolvedValue({ rows: [] });

  expect(await findCredentials(input.email)).toBeNull();
});
