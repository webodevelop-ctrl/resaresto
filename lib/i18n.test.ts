import { describe, expect, it } from "vitest";
import {
  buildFrenchFallback,
  LANG_HEADER,
  listAlternates,
  localizePath,
  readLang,
} from "./i18n";

describe("localizePath", () => {
  it("keeps French addresses and puts English ones under /en", () => {
    expect(localizePath("fr", "/")).toBe("/");
    expect(localizePath("fr", "/reserver")).toBe("/reserver");
    expect(localizePath("en", "/")).toBe("/en");
    expect(localizePath("en", "/reserver")).toBe("/en/reserver");
  });
});

describe("readLang", () => {
  const read = (headers: Record<string, string>) =>
    readLang(new Request("http://localhost/api", { headers }));

  it("reads the language of the page", () => {
    expect(read({ [LANG_HEADER]: "en" })).toBe("en");
    expect(read({ [LANG_HEADER]: "fr" })).toBe("fr");
  });

  it("is French otherwise, whatever the browser prefers", () => {
    expect(read({})).toBe("fr");
    expect(read({ [LANG_HEADER]: "de" })).toBe("fr");
    expect(read({ "Accept-Language": "en-US" })).toBe("fr");
  });
});

describe("listAlternates", () => {
  it("gives both addresses, French by default", () => {
    expect(listAlternates("/").languages).toEqual({
      fr: "/",
      en: "/en",
      "x-default": "/",
    });
  });
});

describe("buildFrenchFallback", () => {
  it("leads to the French page", () => {
    expect(buildFrenchFallback(["reservation", "abc"], {})).toBe(
      "/reservation/abc",
    );
  });

  it("keeps the query", () => {
    expect(
      buildFrenchFallback(["reserver"], {
        date: "2027-01-12",
        time: "19:30",
        tag: ["a", "b"],
        missing: undefined,
      }),
    ).toBe("/reserver?date=2027-01-12&time=19%3A30&tag=a&tag=b");
  });

  it("never leads to another site", () => {
    expect(buildFrenchFallback(["", "example.com"], {})).toBe("/example.com");
  });
});
