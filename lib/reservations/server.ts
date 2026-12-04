import { getStaffSession } from "@/lib/auth";
import { pool } from "@/lib/db";
import { mailer } from "@/lib/mailer";
import { createRateLimiter } from "@/lib/rate-limit";
import { todayInParis } from "./dates";
import { createReservationsHandlers } from "./handlers";
import { createReservationsRepository } from "./repository";
import { createTokenHandlers } from "./token-handlers";

const repository = createReservationsRepository(pool);
const today = () => todayInParis();

export const reservationsHandlers = createReservationsHandlers({
  repository,
  getSession: getStaffSession,
  mailer,
  today,
  ipLimiter: createRateLimiter({ max: 10, windowMs: 60 * 60 * 1000 }),
});

export const tokenHandlers = createTokenHandlers({ repository, mailer, today });
