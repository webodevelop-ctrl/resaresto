import { pool } from "@/lib/db";
import { createGetStaffSession, readSecret } from "@/lib/session";
import { createCredentialsRepository } from "@/lib/users/repository";

export const getSessionSecret = () => readSecret(process.env.SESSION_SECRET);

export const getStaffSession = createGetStaffSession({
  getSecret: getSessionSecret,
  userExists: createCredentialsRepository(pool).exists,
});
