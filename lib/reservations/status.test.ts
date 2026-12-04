import { describe, expect, it } from "vitest";
import { STATUSES, transitionError } from "./status";

const today = "2026-12-04";
const allowed = [
  "confirmed>arrived",
  "confirmed>no_show",
  "confirmed>cancelled",
  "arrived>confirmed",
  "no_show>confirmed",
];
const pairs = STATUSES.flatMap((from) =>
  STATUSES.map((to) => [from, to] as const),
);

describe("transitionError", () => {
  it.each(pairs)("from %s to %s", (from, to) => {
    const error = transitionError(from, to, today, today);

    expect(error === null).toBe(allowed.includes(`${from}>${to}`));
  });

  it("allows cancelling a future reservation", () => {
    expect(
      transitionError("confirmed", "cancelled", "2026-12-05", today),
    ).toBeNull();
  });
});
