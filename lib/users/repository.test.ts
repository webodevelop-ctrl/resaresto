import type { Pool } from "pg";
import { describe, expect, it, vi } from "vitest";
import { createUsersRepository, EmailTakenError } from "./repository";

const user = { id: 1, email: "chef@example.com", createdAt: new Date(0) };
const input = { email: user.email, passwordHash: "hashed" };

function fakeDb(query: ReturnType<typeof vi.fn>) {
  return { query } as unknown as Pick<Pool, "query">;
}

describe("users repository", () => {
  it("lists users without their password hash", async () => {
    const query = vi.fn().mockResolvedValue({ rows: [user] });

    await expect(createUsersRepository(fakeDb(query)).list()).resolves.toEqual([
      user,
    ]);
    expect(query.mock.calls[0][0]).not.toContain("password_hash");
  });

  it("inserts with query parameters", async () => {
    const query = vi.fn().mockResolvedValue({ rows: [user] });

    await expect(
      createUsersRepository(fakeDb(query)).create(input),
    ).resolves.toEqual(user);
    expect(query).toHaveBeenCalledWith(expect.stringContaining("$1, $2"), [
      user.email,
      "hashed",
    ]);
  });

  it("reports an email already in use", async () => {
    const query = vi.fn().mockRejectedValue({ code: "23505" });

    await expect(
      createUsersRepository(fakeDb(query)).create(input),
    ).rejects.toBeInstanceOf(EmailTakenError);
  });

  it("lets other database errors through", async () => {
    const failure = new Error("connection lost");
    const query = vi.fn().mockRejectedValue(failure);

    await expect(
      createUsersRepository(fakeDb(query)).create(input),
    ).rejects.toBe(failure);
  });
});
