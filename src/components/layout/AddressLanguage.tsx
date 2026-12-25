"use client";

import { useEffect, useRef } from "react";

import { useLocale } from "@/components/i18n/LocaleProvider";
import { addressFor, isOpenPage, languageAddress } from "@/lib/i18n/addresses";
import { OFFERED_LOCALES } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n/i18n.constants";
import type { Locale } from "@/lib/i18n/i18n.types";
import { SITE_ORIGIN } from "@/lib/mail/mail.constants";
import { useAddress, useSitePathname } from "@/lib/stranger/useSitePathname";

/**
 * What an open page's address says about its language.
 *
 * On an open page, the links a search engine reads: the canonical address and
 * one for each language, itself among them. React hoists them into the head,
 * in the server's markup too.
 *
 * And a reload, where a page was reached by a move inside the browser from a
 * page in another language: the root layout is shared and is not drawn again
 * for it, so the words around the page would stay in the old one. `own` is the
 * language a page with one address is read in.
 */
export function AddressLanguage({ own }: { own: Locale }) {
  const locale = useLocale();
  const pathname = useSitePathname();
  const address = useAddress();
  const seen = useRef(address);

  useEffect(() => {
    // The first page is drawn by the server in the right language; only a move from it can be wrong.
    if (seen.current === address) return;
    seen.current = address;
    const at = window.location.pathname;
    const expected = languageAddress(at)?.locale ?? (isOpenPage(at) ? DEFAULT_LOCALE : own);
    if (expected !== locale) window.location.reload();
  }, [address, locale, own]);

  if (!isOpenPage(pathname)) return null;
  const url = (language: Locale) => `${SITE_ORIGIN}${addressFor(language, pathname)}`;
  return (
    <>
      <link rel="canonical" href={url(locale)} />
      {OFFERED_LOCALES.map((language) => (
        <link key={language} rel="alternate" hrefLang={LOCALES[language].tag} href={url(language)} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={url(DEFAULT_LOCALE)} />
    </>
  );
}
