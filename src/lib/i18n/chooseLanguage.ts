"use server";

import { cookies } from "next/headers";

import { currentMemberId } from "@/lib/auth/currentSession";

import { OFFERED_LOCALES } from "./dictionaries";
import {
  LANG_CHOSEN_COOKIE,
  LANG_CHOSEN_FOR_SECONDS,
  LANG_COOKIE,
  LANG_REMEMBER_FOR_SECONDS,
} from "./i18n.constants";
import { readLocale } from "./locale";
import { keepChosenLanguage } from "./memberLanguage";

/**
 * A language picked by hand: remembered in this browser, and kept on the
 * account of a member.
 *
 * A Server Function, so that it reaches a reader with no invite too (the whole
 * of /api is behind the gate) and a stop link can be read in the other language
 * with nobody signed in. It decides nothing about the page: an open page's
 * language is its address, which the picker goes to next. What the cookie says
 * is for the pages with one address, and to stop the line that offers a
 * language once one has been chosen, which is why the browser may read it.
 *
 * Two cookies, for the reason `LANG_CHOSEN_COOKIE` gives: the language, for a
 * year, and a minute-long marker saying it was chosen just now, which outranks
 * the account until the account has it.
 */
export async function chooseLanguage(locale: string): Promise<void> {
  const asked = readLocale(locale);
  if (asked === null || !OFFERED_LOCALES.includes(asked)) return;

  const jar = await cookies();
  jar.set({ name: LANG_COOKIE, value: asked, path: "/", maxAge: LANG_REMEMBER_FOR_SECONDS, sameSite: "lax" });
  jar.set({ name: LANG_CHOSEN_COOKIE, value: asked, path: "/", maxAge: LANG_CHOSEN_FOR_SECONDS, sameSite: "lax", httpOnly: true });
  await keepChosenLanguage(await currentMemberId(), asked);
}
