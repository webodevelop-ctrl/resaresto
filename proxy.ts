import { type NextRequest, NextResponse } from "next/server";
import { isKnownEnglishPath } from "@/lib/i18n";

export const config = { matcher: "/en/:path+" };

/**
 * Gives the English 404 page its status: a page cannot set its own. The page is
 * app/(en)/en/[...path]/page.tsx.
 */
export function proxy(request: NextRequest) {
  const segment = request.nextUrl.pathname.split("/")[2];
  return NextResponse.next(
    isKnownEnglishPath(segment) ? undefined : { status: 404 },
  );
}
