import { pool } from "@/lib/db";
import { createHealthHandlers } from "./handlers";

export const healthHandlers = createHealthHandlers({
  pingDatabase: () => pool.query("SELECT 1"),
});
