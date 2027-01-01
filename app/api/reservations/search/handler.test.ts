import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { searchCustomers } from "@/lib/customer-search";
import { createSessionToken, SESSION_COOKIE } from "@/lib/session";
import { createGetHandler } from "./handler";

const searchDouble = vi.fn<typeof searchCustomers>();
const GET = createGetHandler({ searchCustomers: searchDouble });

beforeEach(() => {
  searchDouble.mockReset();
  vi.stubEnv("SESSION_SECRET", "a".repeat(32));
});
afterEach(() => {
  vi.unstubAllEnvs();
});

function request(query: string, connected = true) {
  const headers: HeadersInit = connected
    ? { cookie: `${SESSION_COOKIE}=${createSessionToken(1)}` }
    : {};
  return new NextRequest(
    `http://localhost:3000/api/reservations/search${query}`,
    { headers },
  );
}

it("answers 401 without a session", async () => {
  const response = await GET(request("?name=camille", false));

  expect(response.status).toBe(401);
  expect(searchDouble).not.toHaveBeenCalled();
});

it.each(["", "?name=", "?name=%20a%20", `?name=${"a".repeat(81)}`])(
  "asks for a name of 2 to 80 characters: %j",
  async (query) => {
    const response = await GET(request(query));

    expect(response.status).toBe(400);
    expect(searchDouble).not.toHaveBeenCalled();
  },
);

it("searches the trimmed name", async () => {
  const found = { total: 0, matches: [] };
  searchDouble.mockResolvedValue(found);
  const response = await GET(request("?name=%20Camille%20"));

  expect(await response.json()).toEqual(found);
  expect(searchDouble).toHaveBeenCalledExactlyOnceWith("Camille");
});
