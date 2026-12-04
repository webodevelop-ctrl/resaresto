import { NextResponse, type NextRequest } from "next/server";
import { getStaffSession } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  if (await getStaffSession(request)) return NextResponse.next();
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = { matcher: "/dashboard/:path*" };
