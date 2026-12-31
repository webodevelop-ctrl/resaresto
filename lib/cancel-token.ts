import { createHash, randomBytes } from "node:crypto";

/** The secret of a cancellation link: 256 random bits. */
export function createCancelToken(): string {
  return randomBytes(32).toString("base64url");
}

export function isCancelToken(value: string): boolean {
  return /^[\w-]{43}$/.test(value);
}

/** Only the hash is stored: reading the database gives no usable link. */
export function hashCancelToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
