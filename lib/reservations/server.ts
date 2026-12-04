import { getStaffSession } from "@/lib/auth";
import { pool } from "@/lib/db";
import { mailer } from "@/lib/mailer";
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
});

export const tokenHandlers = createTokenHandlers({ repository, mailer, today });
