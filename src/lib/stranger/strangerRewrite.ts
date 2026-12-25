import type { NextRequest } from "next/server";

import { SESSION_COOKIE } from "@/lib/auth/session";
import { LANGUAGE_TREE } from "@/lib/i18n/addresses";
import { DEFAULT_LOCALE } from "@/lib/i18n/i18n.constants";
import type { Locale } from "@/lib/i18n/i18n.types";
import { reliefAllowed } from "@/lib/suiteServer";

import { ASK_FOR_KEPT_COPY } from "./strangerPath";
import { strangerRouteFor } from "./strangerRoutes";

/**
 * A READER WITH NO SESSION IS ANSWERED FROM THE KEPT COPY OF AN OPEN PAGE.
 *
 * Asked by `answerOpenPage`, which the gate calls AFTER it has said yes to an
 * open path and nowhere else: it decides nothing, so it can never turn a no
 * into a yes (`proxy.ts` says the rule). It answers where the page's kept copy
 * is drawn (at most once an hour, read by no cookie), or null, and null is
 * "answer live, as always". It reads no database.
 *
 * EVERY LANGUAGE IS KEPT, and the address says which: English under
 * `app/(site)/stranger`, each other language under `app/in/[language]`, a
 * second tree with its own root layout, since a kept page has no request to
 * read a language from. No cookie and no browser header changes the answer.
 *
 * LIVE WHENEVER THE REQUEST COULD BE ANYBODY BUT THE ORDINARY STRANGER:
 *
 *  - It is not the live site, and nobody asked for the copy. A dev server
 *    keeps no copy of anything, and the suite's own build is answered live
 *    unless a request says `ASK_FOR_KEPT_COPY`, so a spec that seeds a game
 *    and reads the page in the same minute is not testing the cache
 *    (`reliefAllowed` is the one answer to "is this the live site?": never
 *    true on Vercel).
 *  - It is not a plain GET or HEAD.
 *  - It carries the site's session cookie, valid or not. Not verified here, on
 *    purpose: a request with a cookie is answered by the live page, which does
 *    verify it, and one without cannot be a member. The cheap check can only
 *    ever send somebody to the page that was always right for them.
 *  - It carries any of Google sign-in's cookies: somebody Google has just
 *    sent back has a half-made account the door's page reads.
 *  - The address reads its query and has one (`strangerRouteFor`).
 */

/** Google sign-in's cookies (next-auth), whatever the prefix a secure deployment adds. */
function carriesSignInCookie(request: NextRequest): boolean {
  return request.cookies.getAll().some((cookie) => cookie.name.includes("next-auth"));
}

/** The query a kept copy may be answered for: Next's own `_rsc` (a client navigation) and, for the door, where to go after. */
function queryIsAnswerable(request: NextRequest, readsQuery: boolean, door: boolean): boolean {
  for (const key of request.nextUrl.searchParams.keys()) {
    if (key === "_rsc") continue;
    if (door && key === "next") continue;
    if (readsQuery) return false;
  }
  return true;
}

export function strangerRewrite(request: NextRequest, locale: Locale, pathname: string): string | null {
  if (reliefAllowed() && request.headers.get(ASK_FOR_KEPT_COPY) !== "1") return null;
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  if (request.cookies.has(SESSION_COOKIE) || carriesSignInCookie(request)) return null;

  const route = strangerRouteFor(pathname);
  if (route === null) return null;
  if (!queryIsAnswerable(request, route.readsQuery, pathname === "/join")) return null;

  if (locale === DEFAULT_LOCALE) return route.path;
  return `${LANGUAGE_TREE}/${locale}${pathname === "/" ? "" : pathname}`;
}
