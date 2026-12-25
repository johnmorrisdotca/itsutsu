import { addressFor, isOpenPage } from "./addresses";
import { OFFERED_LOCALES } from "./dictionaries";
import { LANG_COOKIE } from "./i18n.constants";
import type { Locale } from "./i18n.types";
import { negotiate } from "./locale";

/**
 * The same page in the reader's own language, or null when there is nothing to
 * offer. A member's is the one on the account. Anybody else's is what the
 * browser asks for first, until a language has been chosen in it.
 */
export function offeredAddress(
  reading: Locale,
  wanted: readonly string[],
  at: { pathname: string; search: string },
  cookie: string,
  account: Locale | null,
): { locale: Locale; href: string } | null {
  if (!isOpenPage(at.pathname)) return null;
  if (account === null && cookie.split("; ").some((pair) => pair.startsWith(`${LANG_COOKIE}=`))) return null;
  const locale = account ?? negotiate(wanted.join(","), OFFERED_LOCALES);
  if (locale === null || locale === reading) return null;
  return { locale, href: addressFor(locale, `${at.pathname}${at.search}`) };
}
