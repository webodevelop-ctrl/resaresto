import { after } from "next/server";
import { sendCancellation } from "@/lib/mailer";
import { updateReservationStatus } from "@/lib/reservations";
import { createPatchHandler } from "../handler";

export const PATCH = createPatchHandler({
  updateReservationStatus,
  sendCancellation: (reservation) => after(() => sendCancellation(reservation)),
});
