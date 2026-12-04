import { describe, expect, it, vi } from "vitest";
import { createUsersHandlers } from "./handlers";
import { EmailTakenError, type User, type UsersRepository } from "./repository";

const valid = { email: "chef@example.com", password: "a-long-password" };

function setup({ signedIn = true } = {}) {
  const users: User[] = [];
  const hashes: string[] = [];
  const repository: UsersRepository = {
    list: vi.fn(async () => users),
    create: vi.fn(async ({ email, passwordHash }) => {
      if (users.some((user) => user.email === email)) {
        throw new EmailTakenError();
      }
      const user = { id: users.length + 1, email, createdAt: new Date(0) };
      users.push(user);
      hashes.push(passwordHash);
      return user;
    }),
  };
  const handlers = createUsersHandlers({
    repository,
    getSession: async () => (signedIn ? { userId: 1 } : null),
    hashPassword: async (password) => `hashed:${password}`,
  });
  const post = (body: string, type = "application/json") =>
    handlers.POST(
      new Request("http://test/api/users", {
        method: "POST",
        headers: { "Content-Type": type },
        body,
      }),
    );
  const get = () => handlers.GET(new Request("http://test/api/users"));

  return { repository, hashes, post, get };
}

describe("users handlers", () => {
  it("refuses anyone who is not signed in", async () => {
    const { repository, get, post } = setup({ signedIn: false });

    expect((await get()).status).toBe(401);
    expect((await post(JSON.stringify(valid))).status).toBe(401);
    expect(repository.list).not.toHaveBeenCalled();
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("creates a user, storing only the hash", async () => {
    const { hashes, post, get } = setup();

    const response = await post(JSON.stringify(valid));

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      user: {
        id: 1,
        email: valid.email,
        createdAt: "1970-01-01T00:00:00.000Z",
      },
    });
    expect(hashes).toEqual([`hashed:${valid.password}`]);
    expect((await (await get()).json()).users).toHaveLength(1);
  });

  it.each(["not json", "", JSON.stringify({ email: "x", password: "y" })])(
    "answers 400 to the body %j",
    async (body) => {
      const { repository, post } = setup();

      const response = await post(body);

      expect(response.status).toBe(400);
      expect((await response.json()).error).toEqual(expect.any(String));
      expect(repository.create).not.toHaveBeenCalled();
    },
  );

  it("refuses a body that a plain HTML form could send", async () => {
    const { repository, post } = setup();

    const response = await post(JSON.stringify(valid), "text/plain");

    expect(response.status).toBe(400);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("answers 409 to an email already in use", async () => {
    const { post } = setup();
    await post(JSON.stringify(valid));

    const response = await post(JSON.stringify(valid));

    expect(response.status).toBe(409);
  });
});
