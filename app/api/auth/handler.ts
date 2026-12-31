import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { withSession } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { getClientIp, type RateLimiter } from "@/lib/rate-limit";
import {
  createSessionToken,
  SESSION_COOKIE,
  SESSION_DURATION_SECONDS,
} from "@/lib/session";
import type { findCredentials } from "@/lib/users";
import { parseLogin } from "./validation";

type Dependencies = {
  findCredentials: typeof findCredentials;
  /** The failed logins from each IP address, then for each email. */
  ipLimiter: RateLimiter;
  emailLimiter: RateLimiter;
};

let decoyHash: Promise<string> | undefined;

/** Checked for unknown emails, so that response time does not reveal them. */
function getDecoyHash(): Promise<string> {
  return (decoyHash ??= hashPassword(randomBytes(16).toString("hex")));
}

function cookieOptions(request: NextRequest) {
  // Behind a proxy that ends TLS, only this header tells the real protocol.
  const protocol =
    request.headers.get("x-forwarded-proto")?.split(",")[0].trim() ??
    request.nextUrl.protocol.replace(":", "");
  return {
    httpOnly: true,
    secure: protocol === "https",
    sameSite: "lax",
    path: "/",
  } as const;
}

export function createPostHandler({
  findCredentials,
  ipLimiter,
  emailLimiter,
}: Dependencies) {
  return async function POST(request: NextRequest): Promise<Response> {
    const input = parseLogin(await request.json().catch(() => null));
    if (!input) {
      return Response.json(
        { error: "Saisissez votre e-mail et votre mot de passe." },
        { status: 400 },
      );
    }

    // Counted before the costly check, so that simultaneous attempts cannot all
    // pass. Unknown emails count too: the answer must not reveal them.
    const ip = getClientIp(request);
    if (!ipLimiter.take(ip) || !emailLimiter.take(input.email)) {
      return Response.json(
        { error: "Trop d'essais. Réessayez dans 15 minutes." },
        { status: 429 },
      );
    }

    const user = await findCredentials(input.email);
    const matches = await verifyPassword(
      input.password,
      user?.passwordHash ?? (await getDecoyHash()),
    );
    if (!user || !matches) {
      return Response.json(
        { error: "E-mail ou mot de passe incorrect." },
        { status: 401 },
      );
    }

    // Only the failures count.
    ipLimiter.release(ip);
    emailLimiter.release(input.email);
    const response = new NextResponse(null, { status: 204 });
    response.cookies.set(SESSION_COOKIE, createSessionToken(user.id), {
      ...cookieOptions(request),
      maxAge: SESSION_DURATION_SECONDS,
    });
    return response;
  };
}

export const deleteHandler = withSession(async (request) => {
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(SESSION_COOKIE, "", {
    ...cookieOptions(request),
    maxAge: 0,
  });
  return response;
});
