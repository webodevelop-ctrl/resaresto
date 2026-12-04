import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit";

function setup() {
  const clock = { time: 0 };
  const limiter = createRateLimiter({
    max: 2,
    windowMs: 1000,
    now: () => clock.time,
  });
  return { clock, limiter };
}

describe("createRateLimiter", () => {
  it("refuses past the maximum, key by key", () => {
    const { limiter } = setup();

    expect(limiter.take("a")).not.toBeNull();
    expect(limiter.take("a")).not.toBeNull();
    expect(limiter.take("a")).toBeNull();
    expect(limiter.take("b")).not.toBeNull();
  });

  it("frees a place once its window has passed", () => {
    const { clock, limiter } = setup();
    limiter.take("a");
    clock.time = 500;
    limiter.take("a");

    clock.time = 999;
    expect(limiter.take("a")).toBeNull();
    clock.time = 1000;
    expect(limiter.take("a")).not.toBeNull();
    expect(limiter.take("a")).toBeNull();
  });

  it("takes a place back", () => {
    const { limiter } = setup();
    limiter.take("a");
    const release = limiter.take("a")!;

    release();

    expect(limiter.take("a")).not.toBeNull();
    expect(limiter.take("a")).toBeNull();
  });
});
