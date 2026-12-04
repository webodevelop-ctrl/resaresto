import { tokenHandlers } from "@/lib/reservations/server";

type Context = { params: Promise<{ token: string }> };

export async function GET(_request: Request, { params }: Context) {
  return tokenHandlers.GET((await params).token);
}

export async function DELETE(_request: Request, { params }: Context) {
  return tokenHandlers.DELETE((await params).token);
}
