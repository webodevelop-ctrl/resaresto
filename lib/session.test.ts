import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  createSessionToken,
  readSessionToken,
  SESSION_DURATION_SECONDS,
} from "./session";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv("SESSION_SECRET", "a".repeat(32));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it("reads a token it signed", () => {
  expect(readSessionToken(createSessionToken(7))).toEqual({ userId: 7 });
});

it("rejects a missing or malformed token", () => {
  expect(readSessionToken(undefined)).toBeNull();
  expect(readSessionToken("7.abc")).toBeNull();
});

it("rejects a token whose user or signing secret changed", () => {
  const token = createSessionToken(7);

  expect(readSessionToken(token.replace(/^7/, "8"))).toBeNull();
  vi.stubEnv("SESSION_SECRET", "b".repeat(32));
  expect(readSessionToken(token)).toBeNull();
});

it("rejects an expired token", () => {
  const token = createSessionToken(7);
  vi.advanceTimersByTime(SESSION_DURATION_SECONDS * 1000);

  expect(readSessionToken(token)).toBeNull();
});

it("refuses to sign with a short secret", () => {
  vi.stubEnv("SESSION_SECRET", "short");

  expect(() => createSessionToken(7)).toThrow("SESSION_SECRET");
});
