import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { verifyPassword } from "@/lib/password";
import { createSessionToken, SESSION_COOKIE } from "@/lib/session";
import { EmailTakenError, type insertUser } from "@/lib/users";
import { createPostHandler } from "./handler";

const insertDouble = vi.fn<typeof insertUser>();
const POST = createPostHandler({ insertUser: insertDouble });
const valid = { email: "lina@example.com", password: "demo12345678" };

beforeEach(() => {
  insertDouble.mockReset();
  vi.stubEnv("SESSION_SECRET", "a".repeat(32));
});
afterEach(() => vi.unstubAllEnvs());

function post(body: string, token: string | null = createSessionToken(1)) {
  return POST(
    new NextRequest("http://localhost:3000/api/users", {
      method: "POST",
      body,
      headers: token ? { cookie: `${SESSION_COOKIE}=${token}` } : {},
    }),
  );
}

it("creates the user, hashes the password and never returns the hash", async () => {
  const createdAt = new Date("2026-01-02T10:00:00Z");
  // Extra column on purpose: it must not leak into the response.
  insertDouble.mockImplementation(async ({ email, passwordHash }) => ({
    id: 2,
    email,
    createdAt,
    passwordHash,
  }));

  const response = await post(JSON.stringify(valid));

  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({
    id: 2,
    email: valid.email,
    createdAt: createdAt.toISOString(),
  });
  const { passwordHash } = insertDouble.mock.calls[0][0];
  expect(await verifyPassword(valid.password, passwordHash)).toBe(true);
});

it.each([null, "1.9999999999.forged"])(
  "answers 401 with the session %j",
  async (token) => {
    const response = await post(JSON.stringify(valid), token);

    expect(response.status).toBe(401);
    expect(insertDouble).not.toHaveBeenCalled();
  },
);

it.each(["{", "{}", JSON.stringify({ ...valid, password: "short" })])(
  "answers 400 to the body %s",
  async (body) => {
    const response = await post(body);

    expect(response.status).toBe(400);
    expect(await response.json()).toHaveProperty("fields.password");
    expect(insertDouble).not.toHaveBeenCalled();
  },
);

it("answers 409 when the email is taken", async () => {
  insertDouble.mockRejectedValue(new EmailTakenError());

  expect((await post(JSON.stringify(valid))).status).toBe(409);
});

it("does not disguise an unexpected error", async () => {
  insertDouble.mockRejectedValue(new Error("connection lost"));

  await expect(post(JSON.stringify(valid))).rejects.toThrow("connection lost");
});
