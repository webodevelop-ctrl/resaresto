import { hash, verify } from "@node-rs/argon2";
import { getSessionSecret, getStaffSession } from "@/lib/auth";
import { createAuthHandlers } from "@/lib/auth-api/handlers";
import { pool } from "@/lib/db";
import { createSessionToken } from "@/lib/session";
import { createCredentialsRepository } from "@/lib/users/repository";

export const { POST, DELETE } = createAuthHandlers({
  repository: createCredentialsRepository(pool),
  getSession: getStaffSession,
  createToken: (userId) => createSessionToken(userId, getSessionSecret()),
  hashPassword: (password) => hash(password),
  verifyPassword: (hashed, password) => verify(hashed, password),
});
