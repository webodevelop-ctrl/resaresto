import { describe, expect, it, vi } from "vitest";
import { createAuthHandlers } from "./handlers";

const account = { id: 7, passwordHash: "hashed:right-password" };

function setup({ signedIn = false } = {}) {
  const verifyPassword = vi.fn(
    async (hash: string, password: string) => hash === `hashed:${password}`,
  );
  const handlers = createAuthHandlers({
    repository: {
      findByEmail: async (email) =>
        email === "chef@example.com" ? account : null,
    },
    getSession: async () => (signedIn ? { userId: 7 } : null),
    createToken: (userId) => `token-${userId}`,
    hashPassword: async (password) => `hashed:${password}`,
    verifyPassword,
  });
  const login = (body: unknown, type = "application/json") =>
    handlers.POST(
      new Request("http://test/api/auth", {
        method: "POST",
        headers: { "Content-Type": type },
        body: JSON.stringify(body),
      }),
    );
  const logout = () =>
    handlers.DELETE(new Request("http://test/api/auth", { method: "DELETE" }));

  return { login, logout, verifyPassword };
}

describe("login", () => {
  it("sets the session cookie, whatever the case of the email", async () => {
    const response = await setup().login({
      email: " Chef@Example.com",
      password: "right-password",
    });

    expect(response.status).toBe(204);
    expect(response.headers.get("set-cookie")).toMatch(/^session=token-7;/);
  });

  it("answers the same to a wrong password and an unknown email", async () => {
    const { login, verifyPassword } = setup();

    const wrong = await login({ email: "chef@example.com", password: "no" });
    const unknown = await login({ email: "who@example.com", password: "no" });

    expect([wrong.status, unknown.status]).toEqual([401, 401]);
    expect(await wrong.json()).toEqual(await unknown.json());
    expect(wrong.headers.get("set-cookie")).toBeNull();
    expect(unknown.headers.get("set-cookie")).toBeNull();
    // A password is verified in both cases.
    expect(verifyPassword).toHaveBeenCalledTimes(2);
  });

  it("never signs in an unknown email, even with the decoy password", async () => {
    const response = await setup().login({
      email: "who@example.com",
      password: "decoy-password",
    });

    expect(response.status).toBe(401);
  });

  it.each([
    ["no body", null],
    ["no password", { email: "chef@example.com" }],
    ["an invalid email", { email: "chef", password: "x" }],
    [
      "a huge password",
      { email: "chef@example.com", password: "x".repeat(129) },
    ],
  ])("answers 400 to %s, without hashing", async (_label, body) => {
    const { login, verifyPassword } = setup();

    expect((await login(body)).status).toBe(400);
    expect(verifyPassword).not.toHaveBeenCalled();
  });

  it("refuses a body that a plain HTML form could send", async () => {
    const response = await setup().login(
      { email: "chef@example.com", password: "right-password" },
      "text/plain",
    );

    expect(response.status).toBe(400);
  });
});

describe("logout", () => {
  it("clears the cookie", async () => {
    const response = await setup({ signedIn: true }).logout();

    expect(response.status).toBe(204);
    expect(response.headers.get("set-cookie")).toContain("session=; Max-Age=0");
  });

  it("requires a session", async () => {
    expect((await setup().logout()).status).toBe(401);
  });
});
