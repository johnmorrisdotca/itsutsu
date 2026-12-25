import { describe, expect, it } from "vitest";

import { LOCALE_LIST, LOCALES } from "./i18n.constants";
import { offeredAddress } from "./languageOffer";

const at = { pathname: "/games/hex", search: "?from=a" };

describe("offeredAddress", () => {
  it("offers the browser's language, at the same page", () => {
    expect(offeredAddress("en", ["ja-JP", "en"], at, "", false)).toEqual({ locale: "ja", href: "/ja/games/hex?from=a" });
    expect(offeredAddress("ja", ["en-CA"], at, "", false)).toEqual({ locale: "en", href: "/games/hex?from=a" });
  });

  it("offers nothing to a reader of the language already, or of one the site has not", () => {
    expect(offeredAddress("en", ["en-CA", "ja"], at, "", false)).toBeNull();
    expect(offeredAddress("en", ["it"], at, "", false)).toBeNull();
    expect(offeredAddress("en", [], at, "", false)).toBeNull();
  });

  it("offers nothing once a language has been chosen, here or on the account", () => {
    expect(offeredAddress("en", ["ja"], at, "theme=dark; lang=en", false)).toBeNull();
    expect(offeredAddress("en", ["ja"], at, "", true)).toBeNull();
  });

  it("offers nothing on a page with one address", () => {
    expect(offeredAddress("en", ["ja"], { pathname: "/history", search: "" }, "", false)).toBeNull();
  });

  it("has a line in every language the site has a code for", () => {
    for (const locale of LOCALE_LIST) expect(LOCALES[locale].offer, locale).not.toBe("");
  });
});
