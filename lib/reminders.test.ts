import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { sendReminder } from "./mailer";
import {
  getReminderDay,
  listReminderTargets,
  sendReminders,
  type ReminderTarget,
} from "./reminders";

const query = vi.hoisted(() => vi.fn());
vi.mock("./db.ts", () => ({ getPool: () => ({ query }) }));
vi.mock("nodemailer", () => ({
  default: { createTransport: () => ({ sendMail: vi.fn() }) },
}));

function target(overrides: Partial<ReminderTarget> = {}): ReminderTarget {
  return {
    id: 1,
    date: "2026-01-16",
    time: "20:00",
    partySize: 4,
    name: "Camille Exemple",
    email: "camille@example.com",
    ...overrides,
  };
}

beforeEach(() => {
  query.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("getReminderDay", () => {
  it("is the day after the one given", () => {
    expect(getReminderDay("2026-01-15")).toBe("2026-01-16");
    expect(getReminderDay("2026-01-31")).toBe("2026-02-01");
  });

  it("follows the day in Paris, not UTC", () => {
    // Already the 16th in Paris.
    vi.useFakeTimers({ now: new Date("2026-01-15T23:30:00Z") });

    expect(getReminderDay()).toBe("2026-01-17");
  });
});

describe("listReminderTargets", () => {
  it("asks for the reservations of the day, sent as a parameter", async () => {
    query.mockResolvedValue({ rows: [target()] });

    expect(await listReminderTargets("2026-01-16")).toEqual([target()]);
    expect(query).toHaveBeenCalledWith(expect.any(String), ["2026-01-16"]);
  });

  it("leaves out the reservations without an email address", async () => {
    query.mockResolvedValue({ rows: [] });
    await listReminderTargets("2026-01-16");

    expect(query.mock.calls[0][0]).toContain("r.email IS NOT NULL");
  });

  it("keeps only the confirmed reservations: a cancelled one gets no reminder", async () => {
    query.mockResolvedValue({ rows: [] });
    await listReminderTargets("2026-01-16");

    expect(query.mock.calls[0][0]).toContain("r.status = 'booked'");
  });

  it("follows the order of the service", async () => {
    query.mockResolvedValue({ rows: [] });
    await listReminderTargets("2026-01-16");

    expect(query.mock.calls[0][0]).toContain("ORDER BY s.time, r.id");
  });
});

describe("sendReminders", () => {
  it("sends one reminder per reservation, in order, and counts them", async () => {
    const targets = [
      target({ id: 1, time: "12:30" }),
      target({ id: 2, email: "lea@example.com" }),
    ];
    const listDouble = vi.fn(async () => targets);
    const sendDouble = vi.fn<typeof sendReminder>(async () => {});

    const report = await sendReminders("2026-01-16", {
      listReminderTargets: listDouble,
      sendReminder: sendDouble,
    });

    expect(report).toEqual({ date: "2026-01-16", sent: 2 });
    expect(listDouble).toHaveBeenCalledExactlyOnceWith("2026-01-16");
    expect(sendDouble.mock.calls.map(([sent]) => sent)).toEqual(targets);
  });

  it("sends nothing on a day without reservations", async () => {
    const sendDouble = vi.fn<typeof sendReminder>(async () => {});

    const report = await sendReminders("2026-01-18", {
      listReminderTargets: async () => [],
      sendReminder: sendDouble,
    });

    expect(report).toEqual({ date: "2026-01-18", sent: 0 });
    expect(sendDouble).not.toHaveBeenCalled();
  });

  it("waits for each email before the next one", async () => {
    const order: string[] = [];
    const sendDouble = vi.fn<typeof sendReminder>(async ({ name }) => {
      order.push(`start ${name}`);
      await Promise.resolve();
      order.push(`end ${name}`);
    });

    await sendReminders("2026-01-16", {
      listReminderTargets: async () => [
        target({ name: "A" }),
        target({ name: "B" }),
      ],
      sendReminder: sendDouble,
    });

    expect(order).toEqual(["start A", "end A", "start B", "end B"]);
  });
});
