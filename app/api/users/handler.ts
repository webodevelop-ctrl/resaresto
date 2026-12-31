import { withSession } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { EmailTakenError, type insertUser } from "@/lib/users";
import { validateCreateUser } from "./validation";

type Dependencies = { insertUser: typeof insertUser };

export function createPostHandler({ insertUser }: Dependencies) {
  return withSession(async (request) => {
    // Invalid JSON is handled like an empty body.
    const body: unknown = await request.json().catch(() => null);
    const result = validateCreateUser(body);
    if (!result.ok) {
      return Response.json(
        { error: "Saisie invalide.", fields: result.errors },
        { status: 400 },
      );
    }

    const { email, password } = result.data;
    try {
      const user = await insertUser({
        email,
        passwordHash: await hashPassword(password),
      });
      return Response.json(
        { id: user.id, email: user.email, createdAt: user.createdAt },
        { status: 201 },
      );
    } catch (error) {
      if (error instanceof EmailTakenError) {
        return Response.json(
          { error: "Cette adresse e-mail est déjà utilisée." },
          { status: 409 },
        );
      }
      throw error;
    }
  });
}
