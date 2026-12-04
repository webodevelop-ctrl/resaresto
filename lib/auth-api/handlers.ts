import { failure, readJson } from "@/lib/http";
import {
  clearedSessionCookie,
  sessionCookie,
  type GetStaffSession,
} from "@/lib/session";
import type { CredentialsRepository } from "@/lib/users/repository";
import { normalizeEmail, PASSWORD_MAX_LENGTH } from "@/lib/users/validation";

type Dependencies = {
  repository: Pick<CredentialsRepository, "findByEmail">;
  getSession: GetStaffSession;
  createToken: (userId: number) => string;
  hashPassword: (password: string) => Promise<string>;
  verifyPassword: (hash: string, password: string) => Promise<boolean>;
};

const noContent = (cookie: string) =>
  new Response(null, {
    status: 204,
    headers: { "Set-Cookie": cookie, "Cache-Control": "no-store" },
  });

export function createAuthHandlers({
  repository,
  getSession,
  createToken,
  hashPassword,
  verifyPassword,
}: Dependencies) {
  // Verified against when the email is unknown, so that both failures take
  // about the same time and do not reveal which accounts exist.
  let decoy: Promise<string> | undefined;

  return {
    async POST(request: Request): Promise<Response> {
      const body = (await readJson(request)) as Record<string, unknown> | null;
      const email = normalizeEmail(body?.email);
      const password = body?.password;
      // No minimum length here: it applies when an account is created, and the
      // demo account's password is shorter.
      if (
        !email ||
        typeof password !== "string" ||
        !password ||
        password.length > PASSWORD_MAX_LENGTH
      ) {
        return failure(400, "Saisissez votre e-mail et votre mot de passe.");
      }

      const user = await repository.findByEmail(email);
      decoy ??= hashPassword("decoy-password");
      const matches = await verifyPassword(
        user?.passwordHash ?? (await decoy),
        password,
      );
      if (!user || !matches) {
        return failure(401, "E-mail ou mot de passe incorrect.");
      }

      return noContent(sessionCookie(createToken(user.id)));
    },

    async DELETE(request: Request): Promise<Response> {
      if (!(await getSession(request))) {
        return failure(401, "Connexion requise.");
      }
      return noContent(clearedSessionCookie());
    },
  };
}
