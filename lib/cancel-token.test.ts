import { expect, it } from "vitest";
import {
  createCancelToken,
  hashCancelToken,
  isCancelToken,
} from "./cancel-token";

it("creates a new token each time, in the expected shape", () => {
  const token = createCancelToken();

  expect(isCancelToken(token)).toBe(true);
  expect(createCancelToken()).not.toBe(token);
});

it.each(["", "short", "a".repeat(44), `${"a".repeat(42)}/`])(
  "rejects the token %j",
  (value) => {
    expect(isCancelToken(value)).toBe(false);
  },
);

it("hashes a token to 64 hexadecimal characters, always the same", () => {
  const hash = hashCancelToken("secret");

  expect(hash).toMatch(/^[0-9a-f]{64}$/);
  expect(hashCancelToken("secret")).toBe(hash);
  expect(hashCancelToken("other")).not.toBe(hash);
});
