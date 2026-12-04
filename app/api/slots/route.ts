import { getStaffSession } from "@/lib/auth";
import { pool } from "@/lib/db";
import { createSlotsHandlers } from "@/lib/slots/handlers";
import { createSlotsRepository } from "@/lib/slots/repository";

export const { GET, PUT } = createSlotsHandlers({
  repository: createSlotsRepository(pool),
  getSession: getStaffSession,
});
