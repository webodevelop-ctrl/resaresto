import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "session";
export const SESSION_DURATION_SECONDS = 12 * 60 * 60;

export type Session = { userId: number };

const SECRET_MIN_LENGTH = 32;

function sign(payload: string): Buffer {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < SECRET_MIN_LENGTH) {
    throw new Error(
      `SESSION_SECRET must be set, with at least ${SECRET_MIN_LENGTH} characters`,
    );
  }
  return createHmac("sha256", secret).update(payload).digest();
}

/** Returns "userId.expiresAt.signature", with expiresAt in epoch seconds. */
export function createSessionToken(userId: number): string {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS;
  const payload = `${userId}.${expiresAt}`;
  return `${payload}.${sign(payload).toString("base64url")}`;
}

/** Returns null when the token is missing, forged or expired. */
export function readSessionToken(token: string | undefined): Session | null {
  const match = /^(\d+)\.(\d+)\.([\w-]+)$/.exec(token ?? "");
  if (!match) return null;
  const [, userId, expiresAt, signature] = match;
  const expected = sign(`${userId}.${expiresAt}`);
  const actual = Buffer.from(signature, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return null;
  }
  if (Number(expiresAt) <= Date.now() / 1000) return null;
  return { userId: Number(userId) };
}
