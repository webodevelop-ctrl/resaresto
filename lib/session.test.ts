import { describe, expect, it, vi } from "vitest";
import {
  createGetStaffSession,
  createSessionToken,
  readSecret,
  readSessionToken,
  SESSION_MAX_AGE,
  sessionCookie,
} from "./session";

const secret = "s".repeat(32);
const now = Date.UTC(2026, 11, 4);

describe("session token", () => {
  const token = createSessionToken(7, secret, now);

  it("is valid for 30 days", () => {
    const end = now + SESSION_MAX_AGE * 1000;

    expect(SESSION_MAX_AGE).toBe(30 * 86400);
    expect(readSessionToken(token, secret, end - 1)).toEqual({ userId: 7 });
    expect(readSessionToken(token, secret, end)).toBeNull();
  });

  it.each([
    ["another user id", token.replace(/^7\./, "8.")],
    ["a later expiry", token.replace(/\.(\d+)\./, ".9$1.")],
    ["a truncated signature", token.slice(0, -1)],
    ["no signature", token.slice(0, token.lastIndexOf("."))],
    ["garbage", "garbage"],
  ])("rejects %s", (_label, forged) => {
    expect(readSessionToken(forged, secret, now)).toBeNull();
  });

  it("rejects a token signed with another secret", () => {
    expect(readSessionToken(token, "x".repeat(32), now)).toBeNull();
  });

  it("is sent in a protected cookie", () => {
    expect(sessionCookie("abc")).toBe(
      "session=abc; Max-Age=2592000; Path=/; HttpOnly; Secure; SameSite=Lax",
    );
  });

  it.each([undefined, "", "s".repeat(31)])("refuses the secret %j", (value) => {
    expect(() => readSecret(value)).toThrow("SESSION_SECRET");
  });
});

describe("getStaffSession", () => {
  const request = (cookie?: string) =>
    new Request("http://test", { headers: cookie ? { cookie } : {} });
  const setup = (exists = true) => {
    const userExists = vi.fn(async () => exists);
    const getSecret = vi.fn(() => secret);
    return {
      userExists,
      getSecret,
      getSession: createGetStaffSession({ getSecret, userExists }),
    };
  };
  const cookie = `other=1; session=${createSessionToken(7, secret)}`;

  it("returns the session of an existing account", async () => {
    await expect(setup().getSession(request(cookie))).resolves.toEqual({
      userId: 7,
    });
  });

  it("refuses an account that no longer exists", async () => {
    await expect(setup(false).getSession(request(cookie))).resolves.toBeNull();
  });

  it("needs neither secret nor database without a cookie", async () => {
    const { getSession, getSecret, userExists } = setup();

    await expect(getSession(request())).resolves.toBeNull();
    expect(getSecret).not.toHaveBeenCalled();
    expect(userExists).not.toHaveBeenCalled();
  });

  it("does not query the database for a forged cookie", async () => {
    const { getSession, userExists } = setup();

    await expect(getSession(request("session=7.1.x"))).resolves.toBeNull();
    expect(userExists).not.toHaveBeenCalled();
  });
});
