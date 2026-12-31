import { after } from "next/server";
import { sendCancellation } from "@/lib/mailer";
import {
  cancelReservationByToken,
  findReservationByToken,
} from "@/lib/reservations";
import { createDeleteHandler, createGetHandler } from "./handler";

export const GET = createGetHandler({ findReservationByToken });
export const DELETE = createDeleteHandler({
  cancelReservationByToken,
  sendCancellation: (reservation) => after(() => sendCancellation(reservation)),
});
