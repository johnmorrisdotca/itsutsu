import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SESSION_COOKIE } from "@/lib/auth/session";
import { LANGUAGE_HEADER, languageAddress } from "@/lib/i18n/addresses";
import { SUITE_SERVER_ENV } from "@/lib/suiteServer";

import { ASK_FOR_KEPT_COPY } from "./strangerPath";
import { answerOpenPage } from "./openPageAnswer";

/** The live site: production, on Vercel. Every case below is about the live site unless it says otherwise. */
beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv(SUITE_SERVER_ENV, undefined);
});
afterEach(() => vi.unstubAllEnvs());

function ask(path: string, init: { cookie?: string; language?: string; method?: string; asks?: boolean } = {}): NextRequest {
  const headers: Record<string, string> = {};
  if (init.asks === true) headers[ASK_FOR_KEPT_COPY] = "1";
  if (init.cookie !== undefined) headers.cookie = init.cookie;
  if (init.language !== undefined) headers["accept-language"] = init.language;
  return new NextRequest(`https://itsutsu.com${path}`, { method: init.method ?? "GET", headers });
}

/** Where the request was sent, or null when it carried on as it was. */
function rewrittenTo(request: NextRequest): string | null {
  const response = answerOpenPage(request, languageAddress(request.nextUrl.pathname));
  if (response === null) return null;
  const target = response.headers.get("x-middleware-rewrite");
  return target === null ? null : new URL(target).pathname + new URL(target).search;
}

describe("a stranger is answered from the kept copy of an open page", () => {
  it("rewrites a plain visit, and keeps the address in the bar by rewriting rather than redirecting", () => {
    expect(rewrittenTo(ask("/games/gomoku/rules"))).toBe("/stranger/games/gomoku/rules");
    expect(rewrittenTo(ask("/"))).toBe("/stranger");
    expect(rewrittenTo(ask("/games"))).toBe("/stranger/games");
  });

  it("does the same for a crawler that says nothing about language, and for a reader of English", () => {
    expect(rewrittenTo(ask("/learn"))).toBe("/stranger/learn");
    expect(rewrittenTo(ask("/learn", { language: "en-GB,en;q=0.9" }))).toBe("/stranger/learn");
    expect(rewrittenTo(ask("/learn", { language: "it-IT,it;q=0.9" }))).toBe("/stranger/learn");
  });

  it("keeps Next's own query on a client navigation, so the router's cache key still matches", () => {
    expect(rewrittenTo(ask("/games/gomoku?_rsc=abc12"))).toBe("/stranger/games/gomoku?_rsc=abc12");
  });

  it("answers a head request the way it answers a get", () => {
    expect(rewrittenTo(ask("/games/gomoku", { method: "HEAD" }))).toBe("/stranger/games/gomoku");
  });
});

describe("anybody who might be more than an ordinary stranger is answered live", () => {
  it("never rewrites a request with the site's session cookie, whatever it holds", () => {
    expect(rewrittenTo(ask("/games/gomoku", { cookie: `${SESSION_COOKIE}=anything` }))).toBeNull();
    expect(rewrittenTo(ask("/", { cookie: `other=1; ${SESSION_COOKIE}=garbage` }))).toBeNull();
  });

  it("never rewrites a request carrying Google sign-in's cookies, which the door reads", () => {
    expect(rewrittenTo(ask("/join", { cookie: "next-auth.session-token=x" }))).toBeNull();
    expect(rewrittenTo(ask("/join", { cookie: "__Secure-next-auth.session-token=x" }))).toBeNull();
    expect(rewrittenTo(ask("/join", { cookie: "next-auth.csrf-token=x" }))).toBeNull();
  });

  it("never rewrites a request that is not a read", () => {
    expect(rewrittenTo(ask("/join", { method: "POST" }))).toBeNull();
    expect(rewrittenTo(ask("/games/gomoku", { method: "PUT" }))).toBeNull();
  });

  it("answers live a page whose query changes what it says, and ignores a query on one whose does not", () => {
    expect(rewrittenTo(ask("/games?letter=A"))).toBeNull();
    expect(rewrittenTo(ask("/games/cards?kind=puzzle"))).toBeNull();
    expect(rewrittenTo(ask("/join?code=abc"))).toBeNull();
    expect(rewrittenTo(ask("/join?error=x"))).toBeNull();
    expect(rewrittenTo(ask("/join?ask=1"))).toBeNull();
    expect(rewrittenTo(ask("/join?operator=1"))).toBeNull();
    // Where to go afterwards is read in the browser, so the door's copy serves every `next`.
    expect(rewrittenTo(ask("/join?next=%2Fplayers"))).toBe("/stranger/join?next=%2Fplayers");
    expect(rewrittenTo(ask("/games/gomoku/rules?utm_source=mail"))).toBe("/stranger/games/gomoku/rules?utm_source=mail");
  });

  it("answers live an address that is no kept page", () => {
    expect(rewrittenTo(ask("/games/not-a-game"))).toBeNull();
    expect(rewrittenTo(ask("/players"))).toBeNull();
    expect(rewrittenTo(ask("/stranger/games"))).toBeNull();
  });
});

describe("the address alone decides the language", () => {
  it("answers each language from its own copy", () => {
    expect(rewrittenTo(ask("/ja"))).toBe("/in/ja");
    expect(rewrittenTo(ask("/ja/games/gomoku"))).toBe("/in/ja/games/gomoku");
    expect(rewrittenTo(ask("/ja/about"))).toBe("/in/ja/about");
    expect(rewrittenTo(ask("/ja/join?next=%2Fplayers"))).toBe("/in/ja/join?next=%2Fplayers");
  });

  it("takes no notice of a cookie or of what the browser asks for, on either side", () => {
    for (const said of [{ language: "ja-JP,ja;q=0.9" }, { cookie: "lang=ja" }, { cookie: "lang=en; lang-chosen=ja" }]) {
      expect(rewrittenTo(ask("/games/gomoku", said)), JSON.stringify(said)).toBe("/stranger/games/gomoku");
    }
    expect(rewrittenTo(ask("/ja/games/gomoku", { cookie: "lang=en", language: "en" }))).toBe("/in/ja/games/gomoku");
  });

  it("answers anybody else in another language from the live page, told the language", () => {
    for (const request of [ask("/ja/games/gomoku", { cookie: `${SESSION_COOKIE}=x` }), ask("/ja/games?letter=A"), ask("/ja/join", { method: "POST" })]) {
      expect(rewrittenTo(request)?.split("?")[0]).toBe(languageAddress(request.nextUrl.pathname)?.path);
      expect(answerOpenPage(request, languageAddress(request.nextUrl.pathname))?.headers.get(`x-middleware-request-${LANGUAGE_HEADER}`)).toBe("ja");
    }
  });

  it("tells a plain page it is English, whatever a request claims about itself", () => {
    const request = ask("/games/gomoku", { cookie: `${SESSION_COOKIE}=x`, language: "ja" });
    request.headers.set(LANGUAGE_HEADER, "ja");
    const response = answerOpenPage(request, null);
    expect(response?.headers.get("x-middleware-rewrite")).toBeNull();
    expect(response?.headers.get(`x-middleware-request-${LANGUAGE_HEADER}`)).toBe("en");
  });

  it("leaves a file, the API and a way in alone", () => {
    for (const path of ["/api/session", "/sw.js", "/art/games/caro.jpg", "/stop/abc"]) expect(answerOpenPage(ask(path), null), path).toBeNull();
  });
});

describe("where the copy is not made", () => {
  it("is not made by a dev server, which keeps nothing, unless a request asks", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VERCEL", undefined);
    expect(rewrittenTo(ask("/games/gomoku"))).toBeNull();
    expect(rewrittenTo(ask("/games/gomoku", { asks: true }))).toBe("/stranger/games/gomoku");
  });

  it("is not made by the browser suite's own build, so a spec that seeds a game reads the page as it is, unless a request asks", () => {
    vi.stubEnv("VERCEL", undefined);
    vi.stubEnv(SUITE_SERVER_ENV, "1");
    expect(rewrittenTo(ask("/games"))).toBeNull();
    expect(rewrittenTo(ask("/games", { asks: true }))).toBe("/stranger/games");
  });

  it("cannot be asked for into existence a rule that does not hold: asking changes nothing for a member", () => {
    vi.stubEnv("VERCEL", undefined);
    expect(rewrittenTo(ask("/games", { asks: true, cookie: `${SESSION_COOKIE}=x` }))).toBeNull();
  });

  it("is made on the live site whether or not anybody asks, and the header means nothing there", () => {
    expect(rewrittenTo(ask("/games/gomoku"))).toBe("/stranger/games/gomoku");
    expect(rewrittenTo(ask("/games/gomoku", { asks: true }))).toBe("/stranger/games/gomoku");
  });
});
