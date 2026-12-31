import { NextRequest } from "next/server";
import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { hashPassword } from "@/lib/password";
import {
  createSessionToken,
  readSessionToken,
  SESSION_COOKIE,
  SESSION_DURATION_SECONDS,
} from "@/lib/session";
import type { findCredentials } from "@/lib/users";
import { createPostHandler, deleteHandler } from "./handler";

const findDouble = vi.fn<typeof findCredentials>();
const POST = createPostHandler({ findCredentials: findDouble });
const url = "http://localhost:3000/api/auth";
const valid = { email: "lina@example.com", password: "demo1234" };
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await hashPassword(valid.password);
});
beforeEach(() => {
  findDouble.mockReset();
  findDouble.mockResolvedValue({ id: 7, passwordHash });
  vi.stubEnv("SESSION_SECRET", "a".repeat(32));
});
afterEach(() => {
  vi.unstubAllEnvs();
});

function login(body: string, headers: HeadersInit = {}) {
  return POST(new NextRequest(url, { method: "POST", body, headers }));
}

function setCookie(response: Response) {
  return response.headers.get("set-cookie");
}

it("opens a session with the right password", async () => {
  const response = await login(
    JSON.stringify({ ...valid, email: "Lina@Example.com" }),
  );

  expect(response.status).toBe(204);
  expect(findDouble).toHaveBeenCalledWith(valid.email);
  const [pair, ...attributes] = (setCookie(response) ?? "").split("; ");
  const [name, token] = pair.split("=");
  expect(name).toBe(SESSION_COOKIE);
  expect(readSessionToken(token)).toEqual({ userId: 7 });
  expect(attributes).toEqual(
    expect.arrayContaining([
      "HttpOnly",
      "SameSite=lax",
      "Path=/",
      `Max-Age=${SESSION_DURATION_SECONDS}`,
    ]),
  );
  expect(attributes).not.toContain("Secure");
});

it("marks the cookie Secure over HTTPS", async () => {
  const response = await login(JSON.stringify(valid), {
    "x-forwarded-proto": "https",
  });

  expect(setCookie(response)).toContain("; Secure");
});

it("answers the same way to a wrong password and an unknown email", async () => {
  const wrong = await login(JSON.stringify({ ...valid, password: "other" }));
  findDouble.mockResolvedValue(null);
  const unknown = await login(JSON.stringify(valid));

  expect([wrong.status, unknown.status]).toEqual([401, 401]);
  expect(await wrong.json()).toEqual(await unknown.json());
  expect(setCookie(wrong)).toBeNull();
  expect(setCookie(unknown)).toBeNull();
});

it.each(["{", "{}"])("answers 400 to the body %s", async (body) => {
  expect((await login(body)).status).toBe(400);
  expect(findDouble).not.toHaveBeenCalled();
});

it("closes the session", async () => {
  const response = await deleteHandler(
    new NextRequest(url, {
      method: "DELETE",
      headers: { cookie: `${SESSION_COOKIE}=${createSessionToken(7)}` },
    }),
  );

  expect(response.status).toBe(204);
  expect(setCookie(response)).toMatch(/^session=;.*Max-Age=0/);
});

it("answers 401 when logging out without a session", async () => {
  const response = await deleteHandler(
    new NextRequest(url, { method: "DELETE" }),
  );

  expect(response.status).toBe(401);
});
