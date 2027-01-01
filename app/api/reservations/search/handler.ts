import { withSession } from "@/lib/auth";
import type { searchCustomers } from "@/lib/customer-search";
import { parseSearchName, SEARCH_MIN_LENGTH } from "./validation";

type Dependencies = { searchCustomers: typeof searchCustomers };

/** Reserved for the team: names and phone numbers are personal data. */
export function createGetHandler({ searchCustomers }: Dependencies) {
  return withSession(async (request) => {
    const name = parseSearchName(request.nextUrl.searchParams.get("name"));
    if (name === null) {
      return Response.json(
        { error: `Saisissez au moins ${SEARCH_MIN_LENGTH} lettres du nom.` },
        { status: 400 },
      );
    }
    return Response.json(await searchCustomers(name));
  });
}
