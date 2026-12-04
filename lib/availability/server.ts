import { pool } from "@/lib/db";
import { todayInParis } from "@/lib/reservations/dates";
import { createAvailabilityHandlers } from "./handlers";
import { createAvailabilityRepository } from "./repository";

export const availabilityHandlers = createAvailabilityHandlers({
  repository: createAvailabilityRepository(pool),
  today: () => todayInParis(),
});
