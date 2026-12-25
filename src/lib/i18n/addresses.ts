/**
 * THE ADDRESSES OF OPEN PAGES, ONE PER LANGUAGE.
 *
 * English is at the plain address (`/games/gomoku`), every other offered
 * language under its code (`/ja/games/gomoku`), and the address alone decides
 * the language of an open page. A page that needs an invite has one address and
 * follows the account. Read by the gate and by the browser, so it reads nothing
 * of a request.
 */
import { OFFERED_LOCALES } from "./dictionaries";
import { DEFAULT_LOCALE } from "./i18n.constants";
import type { Locale } from "./i18n.types";

/** How the gate tells a live page which language its address asked for. */
export const LANGUAGE_HEADER = "x-itsutsu-language";

/** The folder of `app` that keeps the copies of the other languages' open pages, under `/in/<language>`. */
export const LANGUAGE_TREE = "/in";

/** The languages whose open pages start with their code. */
export const PREFIXED_LOCALES: readonly Locale[] = OFFERED_LOCALES.filter((locale) => locale !== DEFAULT_LOCALE);

/** The pages the gate opens to a stranger, files and API routes left out (`addresses.test.ts` holds the two together). */
const OPEN_PAGES = [
  /^\/$/,
  /^\/games(?:\/[^/]+(?:\/(?:rules|family|background|daily))?)?$/,
  /^\/(?:join|learn|about|dice)(?:\/[^/]+)*$/,
  /^\/(?:thanks|privacy|terms)$/,
];

export function isOpenPage(pathname: string): boolean {
  return OPEN_PAGES.some((page) => page.test(pathname));
}

/** The language and the plain address of `/<code>/…`, or null for anything that is not an open page in another language. */
export function languageAddress(pathname: string): { locale: Locale; path: string } | null {
  const locale = PREFIXED_LOCALES.find((code) => pathname === `/${code}` || pathname.startsWith(`/${code}/`));
  if (locale === undefined) return null;
  const path = pathname.slice(locale.length + 1) || "/";
  return isOpenPage(path) ? { locale, path } : null;
}

/** An address as a reader of `locale` is led to it: an open page takes the language's code, anything else is left alone. */
export function addressFor(locale: Locale, href: string): string {
  if (!PREFIXED_LOCALES.includes(locale)) return href;
  const end = href.search(/[?#]/);
  const path = end === -1 ? href : href.slice(0, end);
  if (!isOpenPage(path)) return href;
  return `/${locale}${path === "/" ? href.slice(1) : href}`;
}
