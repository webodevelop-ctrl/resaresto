import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { checkDatabase } from "@/lib/health";
import { createGetHandler, CHECK_TIMEOUT_MS } from "./handler";

const checkDouble = vi.fn<typeof checkDatabase>();
const GET = createGetHandler({ checkDatabase: checkDouble });

beforeEach(() => {
  checkDouble.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("answers 200 without an account when the database is ready", async () => {
  checkDouble.mockResolvedValue();

  const response = await GET();

  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({ status: "ok" });
});

it("answers 503 without the cause when the database fails", async () => {
  checkDouble.mockRejectedValue(new Error("connect ECONNREFUSED 10.0.0.1"));

  const response = await GET();

  expect(response.status).toBe(503);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({ error: "Service indisponible." });
});

it("answers 503 while a migration is pending, and names it in the log only", async () => {
  checkDouble.mockRejectedValue(new Error("pending migrations: 004_b.sql"));

  const response = await GET();

  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ error: "Service indisponible." });
  expect(console.error).toHaveBeenCalledWith(
    "Health check failed:",
    "pending migrations: 004_b.sql",
  );
});

it("answers 503 when the database stays silent", async () => {
  vi.useFakeTimers();
  checkDouble.mockReturnValue(new Promise(() => {}));

  const pending = GET();
  await vi.advanceTimersByTimeAsync(CHECK_TIMEOUT_MS);

  expect((await pending).status).toBe(503);
});
