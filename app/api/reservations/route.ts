import { insertReservation, listReservations } from "@/lib/reservations";
import { createGetHandler, createPostHandler } from "./handler";

export const GET = createGetHandler({ listReservations });
export const POST = createPostHandler({ insertReservation });
