import { updateReservationStatus } from "@/lib/reservations";
import { createPatchHandler } from "../handler";

export const PATCH = createPatchHandler({ updateReservationStatus });
