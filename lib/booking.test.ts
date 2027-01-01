import { describe, expect, it, vi } from "vitest";
import {
  formatDay,
  formatTime,
  formatLongDay,
  formatPartySize,
  formatReceivedAt,
  listBookableDays,
  parseBookingChoice,
  suggestBooking,
  suggestBookingDay,
} from "./booking";

describe("listBookableDays", () => {
  it("starts today when the restaurant is open", () => {
    // A Thursday.
    expect(listBookableDays("2026-01-15")[0]).toBe("2026-01-15");
  });

  it("skips Sundays and Mondays", () => {
    // A Sunday.
    const days = listBookableDays("2026-01-18");
    expect(days[0]).toBe("2026-01-20");
    expect(days).not.toContain("2026-01-25");
    expect(days).not.toContain("2026-01-26");
  });

  it("stops 60 days later, included", () => {
    // 60 days after Saturday 2026-01-17 is a Wednesday.
    expect(listBookableDays("2026-01-17").at(-1)).toBe("2026-03-18");
  });
});

describe("labels", () => {
  it("writes days and times in French", () => {
    expect(formatDay("2026-01-15")).toBe("jeu. 15 janvier");
    expect(formatLongDay("2026-01-15")).toBe("jeudi 15 janvier");
    expect(formatTime("20:00")).toBe("20h00");
    expect(formatPartySize(1)).toBe("1 personne");
    expect(formatPartySize(4)).toBe("4 personnes");
  });

  it("writes them in English", () => {
    expect(formatDay("2026-01-15", "en")).toBe("Thu 15 January");
    expect(formatLongDay("2026-01-15", "en")).toBe("Thursday 15 January");
    expect(formatTime("12:30", "en")).toBe("12:30 pm");
    expect(formatTime("20:00", "en")).toBe("8:00 pm");
    expect(formatPartySize(1, "en")).toBe("1 guest");
    expect(formatPartySize(4, "en")).toBe("4 guests");
  });
});

describe("formatReceivedAt", () => {
  it.each([
    ["2027-01-12T22:30:00Z", "12 janvier à 23h30"],
    // Already the next day in Paris, in winter then in summer.
    ["2026-01-12T23:05:00Z", "13 janvier à 00h05"],
    ["2026-07-14T22:00:00Z", "15 juillet à 00h00"],
    ["2026-02-01T08:07:00Z", "1er février à 09h07"],
  ])("writes %s in Paris time", (instant, label) => {
    expect(formatReceivedAt(new Date(instant))).toBe(label);
    // The API sends the same instant as text.
    expect(formatReceivedAt(instant)).toBe(label);
  });
});

describe("parseBookingChoice", () => {
  const days = listBookableDays("2026-01-15");
  const suggestion = { date: "2026-01-15", time: "20:00" };

  it("keeps a valid choice", () => {
    expect(
      parseBookingChoice(
        { date: "2026-01-20", partySize: "4", time: "12:30" },
        days,
        suggestion,
      ),
    ).toEqual({ date: "2026-01-20", partySize: 4, time: "12:30" });
  });

  // Issue #7: a party of 8 was replaced by 2.
  it.each([1, 8])("keeps a party of %i, the online limits", (partySize) => {
    expect(
      parseBookingChoice(
        { date: "2026-01-20", partySize: String(partySize), time: "20:00" },
        days,
        suggestion,
      ),
    ).toEqual({ date: "2026-01-20", partySize, time: "20:00" });
  });

  it.each([
    {},
    // A Sunday, too many people, no such time.
    { date: "2026-01-18", partySize: "9", time: "15:00" },
    { date: ["2026-01-20", "2026-01-21"], partySize: "0", time: "" },
    { date: "2025-01-15", partySize: "2.5", time: "20h00" },
  ])("replaces what cannot be booked: %o", (params) => {
    expect(parseBookingChoice(params, days, suggestion)).toEqual({
      ...suggestion,
      partySize: 2,
    });
  });
});

describe("suggestBookingDay", () => {
  it("suggests the day, or the next open one, within the window", () => {
    vi.useFakeTimers({ now: new Date("2026-01-15T12:00:00Z") });
    try {
      expect(suggestBookingDay("2026-01-16")).toBe("2026-01-16");
      // Sunday, then Tuesday.
      expect(suggestBookingDay("2026-01-18")).toBe("2026-01-20");
      expect(suggestBookingDay("2026-01-14")).toBeNull();
      expect(suggestBookingDay("2026-06-02")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("suggestBooking", () => {
  // Thursday, Friday.
  const days = ["2026-01-15", "2026-01-16"];

  it.each([
    ["11:00", "2026-01-15", "20:00"],
    ["20:00", "2026-01-15", "20:00"],
    ["20:01", "2026-01-15", "20:30"],
    ["21:00", "2026-01-15", "21:00"],
    ["21:01", "2026-01-16", "20:00"],
  ])("at %s, suggests %s at %s", (now, date, time) => {
    expect(suggestBooking(days, "2026-01-15", now)).toEqual({ date, time });
  });

  it("suggests 20:00 on the next open day when closed today", () => {
    expect(suggestBooking(days, "2026-01-12", "22:00")).toEqual({
      date: "2026-01-15",
      time: "20:00",
    });
  });

  it("reads the time in Paris", () => {
    // 21:30 in Paris on a Thursday.
    vi.useFakeTimers({ now: new Date("2026-01-15T20:30:00Z") });
    try {
      expect(suggestBooking()).toEqual({ date: "2026-01-16", time: "20:00" });
    } finally {
      vi.useRealTimers();
    }
  });
});
