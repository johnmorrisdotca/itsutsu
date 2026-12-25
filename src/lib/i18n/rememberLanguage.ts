import type { NextRequest, NextResponse } from "next/server";

import { OFFERED_LOCALES } from "./dictionaries";
import { LANG_CHOSEN_COOKIE, LANG_COOKIE, LANG_REMEMBER_FOR_SECONDS } from "./i18n.constants";
import { readLocale } from "./locale";

/**
 * A language just chosen (`chooseLanguage`), kept for a year, on the response
 * the gate had already arrived at.
 *
 * Set here and not by the browser, so that it is not cut short as a cookie a
 * script wrote is; readable by it, since the line offering a language stays
 * away once one has been chosen. It decides nothing: it asks no database who
 * is reading, and nearly every request carries no choice and is handed back
 * as it came.
 */
export function rememberLanguage(request: NextRequest, response: NextResponse): NextResponse {
  const asked = readLocale(request.cookies.get(LANG_CHOSEN_COOKIE)?.value ?? null);
  if (asked === null || !OFFERED_LOCALES.includes(asked) || request.cookies.get(LANG_COOKIE)?.value === asked) return response;
  response.cookies.set({ name: LANG_COOKIE, value: asked, path: "/", maxAge: LANG_REMEMBER_FOR_SECONDS, sameSite: "lax" });
  return response;
}
