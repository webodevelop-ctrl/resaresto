import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { readSessionToken, SESSION_COOKIE, type Session } from "./session";

/** Wraps an API handler reserved for the team: 401 without a valid session. */
export function withSession<Args extends unknown[]>(
  handler: (
    request: NextRequest,
    session: Session,
    ...args: Args
  ) => Promise<Response>,
) {
  return async (request: NextRequest, ...args: Args): Promise<Response> => {
    const session = readSessionToken(
      request.cookies.get(SESSION_COOKIE)?.value,
    );
    if (!session) {
      return Response.json({ error: "Connectez-vous." }, { status: 401 });
    }
    return handler(request, session, ...args);
  };
}

/** The session of the page being rendered, or null. */
export async function getSession(): Promise<Session | null> {
  return readSessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}

/**
 * To call in every /dashboard page, not in a layout: layouts are not rendered
 * again on client navigation.
 */
export async function requireSession(): Promise<Session> {
  return (await getSession()) ?? redirect("/login");
}
