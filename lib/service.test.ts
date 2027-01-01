import { describe, expect, it } from "vitest";
import {
  countBooked,
  findOpenDay,
  getCurrentService,
  getRemaining,
  getService,
} from "./service";

describe("getService", () => {
  it("splits the slots between lunch and dinner", () => {
    expect(getService("12:00")).toBe("lunch");
    expect(getService("13:30")).toBe("lunch");
    expect(getService("19:30")).toBe("dinner");
  });

  it("starts dinner at 16:00 sharp", () => {
    expect(getService("15:59")).toBe("lunch");
    expect(getService("16:00")).toBe("dinner");
  });
});

describe("getCurrentService", () => {
  it("follows the time in Paris, not UTC", () => {
    expect(getCurrentService(new Date("2026-01-15T14:59:00Z"))).toBe("lunch");
    expect(getCurrentService(new Date("2026-01-15T15:00:00Z"))).toBe("dinner");
    expect(getCurrentService(new Date("2026-07-15T14:00:00Z"))).toBe("dinner");
  });
});

describe("countBooked", () => {
  it("counts absences but not cancellations", () => {
    expect(
      countBooked([
        { partySize: 2, status: "booked" },
        { partySize: 3, status: "no_show" },
        { partySize: 4, status: "cancelled" },
      ]),
    ).toBe(5);
  });
});

describe("getRemaining", () => {
  it("is never negative", () => {
    expect(getRemaining(10, 6)).toBe(4);
    expect(getRemaining(4, 6)).toBe(0);
  });
});

describe("findOpenDay", () => {
  it("skips Sunday and Monday", () => {
    // 2026-01-17 is a Saturday.
    expect(findOpenDay("2026-01-17", 1)).toBe("2026-01-20");
    expect(findOpenDay("2026-01-20", -1)).toBe("2026-01-17");
    expect(findOpenDay("2026-01-14", 1)).toBe("2026-01-15");
  });
});
