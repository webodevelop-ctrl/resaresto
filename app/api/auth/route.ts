import { createRateLimiter } from "@/lib/rate-limit";
import { findCredentials } from "@/lib/users";
import { createPostHandler, deleteHandler } from "./handler";

const WINDOW_MS = 15 * 60 * 1000;

export const POST = createPostHandler({
  findCredentials,
  ipLimiter: createRateLimiter({ max: 10, windowMs: WINDOW_MS }),
  // Higher, as anyone can use it up and keep a member of the team out.
  emailLimiter: createRateLimiter({ max: 20, windowMs: WINDOW_MS }),
});
export const DELETE = deleteHandler;
