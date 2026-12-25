import { LANG_CHOSEN_COOKIE, LANG_CHOSEN_FOR_SECONDS } from "./i18n.constants";
import type { Locale } from "./i18n.types";

/**
 * A language picked by hand, said in the minute-long cookie the next request
 * carries (`LANG_CHOSEN_COOKIE`). The gate keeps it for a year from there
 * (`rememberLanguage`) and the next live render puts it on a member's account.
 *
 * Written by the browser and not by a Server Function: a function that sets a
 * cookie draws the page again in the same answer, and for a kept copy in
 * another language that is the other root layout, so the router loaded the old
 * address over the one the reader had asked for.
 */
export function chooseLanguage(locale: Locale): void {
  document.cookie = `${LANG_CHOSEN_COOKIE}=${locale}; path=/; max-age=${LANG_CHOSEN_FOR_SECONDS}; samesite=lax`;
}
