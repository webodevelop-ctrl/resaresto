import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { pingDatabase } from "@/lib/health";
import { createGetHandler, PING_TIMEOUT_MS } from "./handler";

const pingDouble = vi.fn<typeof pingDatabase>();
const GET = createGetHandler({ pingDatabase: pingDouble });

beforeEach(() => {
  pingDouble.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("answers 200 without an account when the database answers", async () => {
  pingDouble.mockResolvedValue();

  const response = await GET();

  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({ status: "ok" });
});

it("answers 503 without the cause when the database fails", async () => {
  pingDouble.mockRejectedValue(new Error("connect ECONNREFUSED 10.0.0.1"));

  const response = await GET();

  expect(response.status).toBe(503);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({ error: "Service indisponible." });
});

it("answers 503 when the database stays silent", async () => {
  vi.useFakeTimers();
  pingDouble.mockReturnValue(new Promise(() => {}));

  const pending = GET();
  await vi.advanceTimersByTimeAsync(PING_TIMEOUT_MS);

  expect((await pending).status).toBe(503);
});
