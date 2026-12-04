import type { Pool } from "pg";

export type User = { id: number; email: string; createdAt: Date };

export type UsersRepository = {
  list: () => Promise<User[]>;
  create: (user: { email: string; passwordHash: string }) => Promise<User>;
};

export class EmailTakenError extends Error {}

const UNIQUE_VIOLATION = "23505";
const COLUMNS = 'id, email, created_at AS "createdAt"';

export function createUsersRepository(
  db: Pick<Pool, "query">,
): UsersRepository {
  return {
    async list() {
      const { rows } = await db.query<User>(
        `SELECT ${COLUMNS} FROM users ORDER BY email`,
      );
      return rows;
    },

    async create({ email, passwordHash }) {
      try {
        const { rows } = await db.query<User>(
          `INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING ${COLUMNS}`,
          [email, passwordHash],
        );
        return rows[0];
      } catch (error) {
        if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
          throw new EmailTakenError();
        }
        throw error;
      }
    },
  };
}

export type CredentialsRepository = {
  findByEmail: (
    email: string,
  ) => Promise<{ id: number; passwordHash: string } | null>;
  exists: (id: number) => Promise<boolean>;
};

export function createCredentialsRepository(
  db: Pick<Pool, "query">,
): CredentialsRepository {
  return {
    async findByEmail(email) {
      const { rows } = await db.query<{ id: number; passwordHash: string }>(
        'SELECT id, password_hash AS "passwordHash" FROM users WHERE email = $1',
        [email],
      );
      return rows[0] ?? null;
    },

    async exists(id) {
      const { rows } = await db.query("SELECT 1 FROM users WHERE id = $1", [
        id,
      ]);
      return rows.length > 0;
    },
  };
}
