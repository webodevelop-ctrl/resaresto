import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createRateLimiter, getClientIp } from "./rate-limit";

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-01-14T10:00:00Z") });
});
afterEach(() => {
  vi.useRealTimers();
});

it("limits each key on its own", () => {
  const limiter = createRateLimiter({ max: 2, windowMs: 1000 });

  expect([1, 2, 3].map(() => limiter.take("a"))).toEqual([true, true, false]);
  expect(limiter.take("b")).toBe(true);
});

it("slides: each use expires after the window", () => {
  const limiter = createRateLimiter({ max: 2, windowMs: 1000 });
  limiter.take("a");
  vi.advanceTimersByTime(600);
  limiter.take("a");

  vi.advanceTimersByTime(399);
  expect(limiter.take("a")).toBe(false);
  vi.advanceTimersByTime(1);
  expect(limiter.take("a")).toBe(true);
  expect(limiter.take("a")).toBe(false);
});

it("gives a use back", () => {
  const limiter = createRateLimiter({ max: 1, windowMs: 1000 });
  limiter.release("a");
  limiter.take("a");
  limiter.release("a");

  expect(limiter.take("a")).toBe(true);
  expect(limiter.take("a")).toBe(false);
});

it.each([
  ["203.0.113.7", "203.0.113.7"],
  ["1.1.1.1, 203.0.113.7", "203.0.113.7"],
  [null, "unknown"],
])("reads the address added last in %j", (header, expected) => {
  const headers: HeadersInit = header ? { "x-forwarded-for": header } : {};
  const request = new NextRequest("http://localhost:3000", { headers });

  expect(getClientIp(request)).toBe(expected);
});
