import { getPool } from "./db";

export type User = { id: number; email: string; createdAt: Date };

const UNIQUE_VIOLATION = "23505";

export class EmailTakenError extends Error {
  constructor() {
    super("Email already in use");
    this.name = "EmailTakenError";
  }
}

/** Throws EmailTakenError when the address already has an account. */
export async function insertUser(input: {
  email: string;
  passwordHash: string;
}): Promise<User> {
  try {
    const { rows } = await getPool().query<User>(
      `INSERT INTO users (email, password_hash)
       VALUES ($1, $2)
       RETURNING id, email, created_at AS "createdAt"`,
      [input.email, input.passwordHash],
    );
    return rows[0];
  } catch (error) {
    if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
      throw new EmailTakenError();
    }
    throw error;
  }
}

/** What a login needs: the account and the hash to compare with. */
export type Credentials = { id: number; passwordHash: string };

/** Expects an email already in lower case, as stored. */
export async function findCredentials(
  email: string,
): Promise<Credentials | null> {
  const { rows } = await getPool().query<Credentials>(
    `SELECT id, password_hash AS "passwordHash" FROM users WHERE email = $1`,
    [email],
  );
  return rows[0] ?? null;
}
