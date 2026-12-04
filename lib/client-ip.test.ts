import { describe, expect, it } from "vitest";
import { clientIp } from "./client-ip";

const ip = (header?: string) =>
  clientIp(
    new Request("http://test", {
      headers: header === undefined ? {} : { "X-Forwarded-For": header },
    }),
  );

describe("clientIp", () => {
  it("takes the last address, not what the client put before it", () => {
    expect(ip("203.0.113.9")).toBe("203.0.113.9");
    expect(ip("1.2.3.4, 203.0.113.9")).toBe("203.0.113.9");
  });

  it("groups the requests without an address", () => {
    expect(ip()).toBe("unknown");
    expect(ip("")).toBe("unknown");
  });
});
