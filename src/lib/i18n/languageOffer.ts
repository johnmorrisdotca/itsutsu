import { addressFor, isOpenPage } from "./addresses";
import { OFFERED_LOCALES } from "./dictionaries";
import { LANG_COOKIE } from "./i18n.constants";
import type { Locale } from "./i18n.types";
import { negotiate } from "./locale";

/**
 * The same page in the reader's own language, or null when there is nothing to
 * offer: the page has one address, the reader has chosen a language (on the
 * account, or in this browser), or what the browser asks for first is the
 * language already read, or none of the site's.
 */
export function offeredAddress(
  reading: Locale,
  wanted: readonly string[],
  at: { pathname: string; search: string },
  cookie: string,
  chosenOnAccount: boolean,
): { locale: Locale; href: string } | null {
  if (chosenOnAccount || !isOpenPage(at.pathname)) return null;
  if (cookie.split("; ").some((pair) => pair.startsWith(`${LANG_COOKIE}=`))) return null;
  const locale = negotiate(wanted.join(","), OFFERED_LOCALES);
  if (locale === null || locale === reading) return null;
  return { locale, href: addressFor(locale, `${at.pathname}${at.search}`) };
}
