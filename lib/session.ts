import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "session";
export const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // seconds
const SECRET_MIN_LENGTH = 32;
const ATTRIBUTES = "Path=/; HttpOnly; Secure; SameSite=Lax";

export type StaffSession = { userId: number };

export type GetStaffSession = (
  request: Request,
) => Promise<StaffSession | null>;

export function readSecret(value: string | undefined): string {
  if (!value || value.length < SECRET_MIN_LENGTH) {
    throw new Error(
      `SESSION_SECRET doit contenir au moins ${SECRET_MIN_LENGTH} caractères.`,
    );
  }
  return value;
}

const sign = (payload: string, secret: string) =>
  createHmac("sha256", secret).update(payload).digest("base64url");

export function createSessionToken(
  userId: number,
  secret: string,
  now = Date.now(),
): string {
  const expiresAt = Math.floor(now / 1000) + SESSION_MAX_AGE;
  const payload = `${userId}.${expiresAt}`;
  return `${payload}.${sign(payload, secret)}`;
}

/** Returns the session of an authentic, unexpired token. */
export function readSessionToken(
  token: string,
  secret: string,
  now = Date.now(),
): StaffSession | null {
  const match = /^(\d+)\.(\d+)\.([\w-]+)$/.exec(token);
  if (!match) return null;
  const [, userId, expiresAt, signature] = match;

  const expected = Buffer.from(sign(`${userId}.${expiresAt}`, secret));
  const received = Buffer.from(signature);
  if (
    received.length !== expected.length ||
    !timingSafeEqual(received, expected)
  ) {
    return null;
  }
  if (Number(expiresAt) * 1000 <= now) return null;

  return { userId: Number(userId) };
}

export const sessionCookie = (token: string) =>
  `${SESSION_COOKIE}=${token}; Max-Age=${SESSION_MAX_AGE}; ${ATTRIBUTES}`;

export const clearedSessionCookie = () =>
  `${SESSION_COOKIE}=; Max-Age=0; ${ATTRIBUTES}`;

function readCookie(request: Request): string | null {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [name, ...value] = part.trim().split("=");
    if (name === SESSION_COOKIE) return value.join("=") || null;
  }
  return null;
}

export function createGetStaffSession({
  getSecret,
  userExists,
}: {
  getSecret: () => string;
  userExists: (id: number) => Promise<boolean>;
}): GetStaffSession {
  return async (request) => {
    const token = readCookie(request);
    if (!token) return null;
    const session = readSessionToken(token, getSecret());
    // A signed cookie outlives its account: check the account is still there.
    if (!session || !(await userExists(session.userId))) return null;
    return session;
  };
}
