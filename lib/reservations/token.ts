// The secret of the cancellation link. Only its hash is stored.
import { createHash, randomBytes } from "node:crypto";

/** 256 random bits, 43 characters safe in a URL. */
export const createCancelToken = () => randomBytes(32).toString("base64url");

export const isCancelToken = (value: string) => /^[\w-]{43}$/.test(value);

export const hashCancelToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");
