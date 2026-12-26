import "server-only";

import { cookies, headers } from "next/headers";
import { cache } from "react";

import { currentMemberId } from "@/lib/auth/currentSession";

import { OFFERED_LOCALES } from "./dictionaries";
import { LANGUAGE_HEADER } from "./addresses";
import { translatorFor } from "./translations";
import type { Say } from "./messages.types";
import { LANG_CHOSEN_COOKIE, LANG_COOKIE } from "./i18n.constants";
import type { Locale } from "./i18n.types";
import { keepChosenLanguage, languageOnAccount } from "./memberLanguage";
import { readLocale, resolveLocale } from "./locale";

/**
 * The language this reader's pages with one address are answered in: the
 * account's, or what this browser was told or asks for.
 *
 * The only impure half of the i18n library, and it is deliberately thin: it
 * gathers four strings and hands them to `resolveLocale`, which is where
 * every decision actually lives. Everything above it is testable by value.
 *
 * ONCE PER REQUEST. An ordinary page asks three or four times — the document
 * element, the colophon, the page — and `cache()` makes that one reading of
 * one request, which is what `layout.tsx` already relies on when it passes
 * the same locale to `LocaleProvider` so the server and the browser cannot
 * disagree at hydration. It is also what stops the account write below
 * happening once per caller.
 *
 * **What the account costs, and it is nothing.** Three of the four sources
 * are on the request itself. The fourth is the member's own choice, read off
 * the signed-in member's row — the one row every server-rendered page already
 * reads to say who is here — so a signed-in reader pays no query they were not
 * paying and a signed-out one pays none at all. See `memberLanguage.ts`, and
 * `memberPreferences.ts` for why the store is one JSON column.
 *
 * **What this costs, measured rather than assumed.** Reading a cookie or a
 * header opts a route out of static rendering. That would be a real price on
 * this site — a database read in a prerendered rules page once failed a whole
 * deploy — except that there is nothing here left to opt out. `pnpm build` on
 * 2026-09-10 reported 58 dynamic routes and six static ones, and all six are
 * assets: `/robots.txt`, `/icon.svg`, `/apple-icon.png`, `/icon-192.png`
 * equivalents, the manifest and the OpenGraph image. Every page is already
 * server-rendered on demand, because `SiteHeader` asks who is signed in and
 * that is a cookie read on every page there is.
 *
 * **What it would cost if that changed.** The moment any page wants to be
 * prerendered again, this function is the wrong way to reach it and the
 * locale has to arrive in the path instead — `/es/rules/hex`, an `app/[lang]`
 * segment and `generateStaticParams`, which is what Next's own guide
 * recommends and the only shape that survives static rendering. That is why
 * `resolveLocale` takes named sources rather than reading anything: a path
 * segment is one more string arriving there, and nothing below it moves.
 */
export const readersLocale = cache(async (): Promise<Locale> => {
  const [jar, head] = await Promise.all([cookies(), headers()]);
  const justChosen = jar.get(LANG_CHOSEN_COOKIE)?.value ?? null;
  /*
   * Who is here, which this request has already worked out or is about to:
   * `currentSession` reads the same cookie the masthead reads, and the member
   * row underneath is `cache()`d for the rest of the request. Null for a
   * stranger and for a session with no member behind it, neither of whom has an
   * account for a language to live on — and a member who came in with an invite
   * code has one, like anybody else.
   */
  const memberId = await currentMemberId();
  /*
   * A choice is kept HERE rather than in the gate, and the gate is why it has
   * to be: `proxy.ts` cannot reach the database, so all it can do is say in a
   * cookie that a language was just asked for. This is the first thing that
   * both knows who is asking and is allowed to write. `memberFilter.ts` keeps
   * the players filter the same way and for the same second reason — a page
   * body is rendered only when the page was really asked for, where a gate
   * answers a prefetch too.
   */
  await keepChosenLanguage(memberId, readLocale(justChosen));
  return resolveLocale(
    {
      justChosen,
      onAccount: await languageOnAccount(memberId),
      remembered: jar.get(LANG_COOKIE)?.value ?? null,
      accepts: head.get("accept-language"),
    },
    OFFERED_LOCALES,
  );
});

/**
 * The language an open page's address asked for, or null on a page with one
 * address. The gate says it in a header; a kept copy in another language has
 * no request, and its route says it instead.
 */
async function addressLocale(): Promise<Locale | null> {
  const said = readLocale((await headers()).get(LANGUAGE_HEADER));
  if (said !== null) return said;
  try {
    const { lang } = await import("next/root-params");
    return readLocale(await lang());
  } catch {
    // Outside the app's render (a unit test, a route handler) there is no route to ask.
    return null;
  }
}

/**
 * The language this request should be answered in: the address's on an open
 * page, and the reader's own on any other. The reader's is worked out either
 * way, since that is also where a language just chosen reaches the account.
 */
export const currentLocale = cache(async (): Promise<Locale> => {
  const [address, own] = await Promise.all([addressLocale(), readersLocale()]);
  return address ?? own;
});

/** The site, ready to talk to whoever sent this request. */
export async function currentTranslations(): Promise<Say> {
  return translatorFor(await currentLocale());
}

/**
 * The site, ready to talk to somebody whose own language is already known, as the page an email links to: the
 * stop page reads the language of the member the link's signed token names, because the email it came from was
 * written in it (ENJA-12), and the reader holding the link may not be signed in at all.
 *
 * Only the account's place in the order differs from `currentLocale`. A language chosen a moment ago on this very
 * request still wins, and with nothing saved on the account the cookie and then the browser's own header answer, as
 * they do everywhere. It keeps nothing: the reader is not necessarily that member, so a choice made here is not
 * written to anybody's account.
 */
export async function translationsForAccount(onAccount: Locale | null): Promise<Say> {
  const [jar, head] = await Promise.all([cookies(), headers()]);
  return translatorFor(
    resolveLocale(
      {
        justChosen: jar.get(LANG_CHOSEN_COOKIE)?.value ?? null,
        onAccount,
        remembered: jar.get(LANG_COOKIE)?.value ?? null,
        accepts: head.get("accept-language"),
      },
      OFFERED_LOCALES,
    ),
  );
}
