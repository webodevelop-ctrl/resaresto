import { failure, readJson } from "@/lib/http";
import type { GetStaffSession } from "@/lib/session";
import { EmailTakenError, type UsersRepository } from "./repository";
import { validateNewUser } from "./validation";

type Dependencies = {
  repository: UsersRepository;
  getSession: GetStaffSession;
  hashPassword: (password: string) => Promise<string>;
};

const unauthorized = () => failure(401, "Connexion requise.");

export function createUsersHandlers({
  repository,
  getSession,
  hashPassword,
}: Dependencies) {
  return {
    async GET(request: Request): Promise<Response> {
      if (!(await getSession(request))) return unauthorized();

      return Response.json(
        { users: await repository.list() },
        { headers: { "Cache-Control": "no-store" } },
      );
    },

    async POST(request: Request): Promise<Response> {
      if (!(await getSession(request))) return unauthorized();

      const result = validateNewUser(await readJson(request));
      if (!result.ok) return failure(400, result.error);

      const { email, password } = result.value;
      try {
        const user = await repository.create({
          email,
          passwordHash: await hashPassword(password),
        });
        return Response.json({ user }, { status: 201 });
      } catch (error) {
        if (error instanceof EmailTakenError) {
          return failure(409, "Cette adresse e-mail est déjà utilisée.");
        }
        throw error;
      }
    },
  };
}
