import { getStaffSession } from "@/lib/auth";
import { pool } from "@/lib/db";
import { todayInParis } from "./dates";
import { createReservationsHandlers } from "./handlers";
import { createReservationsRepository } from "./repository";

export const reservationsHandlers = createReservationsHandlers({
  repository: createReservationsRepository(pool),
  getSession: getStaffSession,
  today: () => todayInParis(),
});
