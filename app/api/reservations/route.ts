import { after } from "next/server";
import { sendConfirmation } from "@/lib/mailer";
import { createRateLimiter } from "@/lib/rate-limit";
import { insertReservation, listReservations } from "@/lib/reservations";
import { createGetHandler, createPostHandler } from "./handler";

const ONE_HOUR_MS = 60 * 60 * 1000;

export const GET = createGetHandler({ listReservations });
export const POST = createPostHandler({
  insertReservation,
  limiter: createRateLimiter({ max: 10, windowMs: ONE_HOUR_MS }),
  sendConfirmation: (...args) => after(() => sendConfirmation(...args)),
});
