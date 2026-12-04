import { afterEach, describe, expect, it, vi } from "vitest";
import { createHealthHandlers } from "./handlers";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("health handlers", () => {
  it("answers 200 when the database answers", async () => {
    const pingDatabase = vi.fn(async () => ({ rows: [] }));
    const { GET } = createHealthHandlers({ pingDatabase });

    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({ status: "ok" });
    expect(pingDatabase).toHaveBeenCalledTimes(1);
  });

  it("answers 503 without details when the database fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("connect ECONNREFUSED 127.0.0.1:5432");
    const { GET } = createHealthHandlers({
      pingDatabase: async () => {
        throw error;
      },
    });

    const response = await GET();

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ status: "error" });
    expect(log).toHaveBeenCalledWith("Health check failed:", error);
  });

  it("answers 503 when the database does not answer in time", async () => {
    vi.useFakeTimers();
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { GET } = createHealthHandlers({
      pingDatabase: () => new Promise(() => {}),
      timeoutMs: 3000,
    });

    const pending = GET();
    await vi.advanceTimersByTimeAsync(3000);

    expect((await pending).status).toBe(503);
  });
});
