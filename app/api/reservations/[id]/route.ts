import { reservationsHandlers } from "@/lib/reservations/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return reservationsHandlers.PATCH(request, (await params).id);
}
