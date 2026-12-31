import { listReservations } from "@/lib/reservations";
import { listSlots } from "@/lib/slots";
import { createGetHandler } from "./handler";

export const GET = createGetHandler({ listSlots, listReservations });
