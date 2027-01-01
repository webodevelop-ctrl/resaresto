import { checkDatabase } from "@/lib/health";
import { createGetHandler } from "./handler";

// Never prerendered at build time: each call must reach the database.
export const dynamic = "force-dynamic";

export const GET = createGetHandler({ checkDatabase });
