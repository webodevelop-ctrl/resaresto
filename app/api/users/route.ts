import { hash } from "@node-rs/argon2";
import { getStaffSession } from "@/lib/auth";
import { pool } from "@/lib/db";
import { createUsersHandlers } from "@/lib/users/handlers";
import { createUsersRepository } from "@/lib/users/repository";

// The default algorithm of @node-rs/argon2 is argon2id.
export const { GET, POST } = createUsersHandlers({
  repository: createUsersRepository(pool),
  getSession: getStaffSession,
  hashPassword: (password) => hash(password),
});
