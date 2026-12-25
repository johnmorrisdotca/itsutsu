import { readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { wouldBeOpen } from "@/proxy";

import { addressFor, isOpenPage, languageAddress, PREFIXED_LOCALES } from "./addresses";

/** Every route `app` serves a page at, a slug standing where the address has one. */
function routes(dir = join(process.cwd(), "src/app/(site)"), prefix = ""): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      // The kept copies and the catch-all for unmatched addresses are nobody's page.
      if (entry.name === "stranger" || entry.name.startsWith("[...")) return [];
      return routes(join(dir, entry.name), `${prefix}/${entry.name.startsWith("[") ? "gomoku" : entry.name}`);
    }
    return entry.name === "page.tsx" ? [prefix || "/"] : [];
  });
}

describe("which addresses have one per language", () => {
  it("is every page the gate opens to a stranger, and no other", () => {
    const pages = routes();
    expect(pages.length).toBeGreaterThan(50);
    for (const path of pages) expect(isOpenPage(path), path).toBe(wouldBeOpen(path));
  });

  it("is never a file, a route of the API or a way in", () => {
    for (const path of ["/api/session", "/api/auth/signin", "/art/games/caro.jpg", "/brand/x.svg", "/sw.js", "/robots.txt", "/manifest.webmanifest", "/offline.html", "/stop/abc", "/embed"]) {
      expect(isOpenPage(path), path).toBe(false);
    }
  });

  it("puts the code before an open page, and leaves everything else alone", () => {
    for (const locale of PREFIXED_LOCALES) {
      expect(addressFor(locale, "/")).toBe(`/${locale}`);
      expect(addressFor(locale, "/?a=1")).toBe(`/${locale}?a=1`);
      expect(addressFor(locale, "/games/gomoku#rules")).toBe(`/${locale}/games/gomoku#rules`);
      expect(addressFor(locale, "/join?next=%2Fplay")).toBe(`/${locale}/join?next=%2Fplay`);
      for (const same of ["/play", "/games/gomoku/play", "/api/me", "?month=2026-12", "#top", "https://example.com/games", "//example.com/games"]) {
        expect(addressFor(locale, same), same).toBe(same);
      }
    }
    expect(addressFor("en", "/games")).toBe("/games");
  });

  it("reads the language and the plain address back", () => {
    expect(languageAddress("/ja")).toEqual({ locale: "ja", path: "/" });
    expect(languageAddress("/ja/games/gomoku/rules")).toEqual({ locale: "ja", path: "/games/gomoku/rules" });
    // English has the plain address, a code nobody speaks is no code, and the case is the code's own.
    for (const path of ["/games", "/en", "/en/games", "/xx/games", "/JA/games", "/jp/about", "/japan", "/ja/me", "/ja/api/session"]) {
      expect(languageAddress(path), path).toBeNull();
    }
  });

  it("never reads another site's address out of one of its own", () => {
    for (const path of ["/ja//other.example", "/ja/\\other.example", "/ja/%2F%2Fother.example", "/ja/%5Cother.example", "/ja///games", "/ja/\t/other.example"]) {
      expect(languageAddress(path), JSON.stringify(path)).toBeNull();
    }
  });
});
