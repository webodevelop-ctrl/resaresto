import { updateSlotCapacity } from "@/lib/slots";
import { createPatchHandler } from "../handler";

export const PATCH = createPatchHandler({ updateSlotCapacity });
