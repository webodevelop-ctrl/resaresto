import { createHash, randomBytes } from "node:crypto";

const TOKEN_BYTES = 32;
// 32 bytes in base64url: 43 characters among letters, digits, "-" and "_".
const TOKEN_PATTERN = /^[\w-]{43}$/;

/** The secret of a cancellation link: 256 random bits. */
export function createCancelToken(): string {
  return randomBytes(TOKEN_BYTES).toString("base64url");
}

/** True for the shape of a token: it says nothing about its existence. */
export function isCancelToken(value: string): boolean {
  return TOKEN_PATTERN.test(value);
}

/** Only the hash is stored: reading the database gives no usable link. */
export function hashCancelToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
