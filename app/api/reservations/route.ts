import { after } from "next/server";
import { sendConfirmation } from "@/lib/mailer";
import { insertReservation, listReservations } from "@/lib/reservations";
import { createGetHandler, createPostHandler } from "./handler";

export const GET = createGetHandler({ listReservations });
export const POST = createPostHandler({
  insertReservation,
  sendConfirmation: (...args) => after(() => sendConfirmation(...args)),
});
