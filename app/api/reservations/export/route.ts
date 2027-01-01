import { listReservations } from "@/lib/reservations";
import { createExportHandler } from "./handler";

export const GET = createExportHandler({ listReservations });
