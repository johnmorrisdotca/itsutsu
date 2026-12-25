"use client";

import { useEffect, useState } from "react";

import { useLocale } from "@/components/i18n/LocaleProvider";
import { TAP_HEIGHT } from "@/components/ui/ui.constants";
import { chooseLanguage } from "@/lib/i18n/chooseLanguage";
import { LOCALES } from "@/lib/i18n/i18n.constants";
import { offeredAddress } from "@/lib/i18n/languageOffer";
import { useSitePathname } from "@/lib/stranger/useSitePathname";

/**
 * One line on an open page, in the language it offers. Nobody is sent
 * anywhere. Worked out in the browser, since a kept page cannot read the
 * request, and held to the foot of the window over the end of the page, so
 * that nothing moves when it arrives.
 */
export function LanguageOffer({ chosen }: { chosen: boolean }) {
  const reading = useLocale();
  const pathname = useSitePathname();
  const [offer, setOffer] = useState<ReturnType<typeof offeredAddress>>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the browser's languages are known only here
    setOffer(offeredAddress(reading, navigator.languages, { pathname, search: window.location.search }, document.cookie, chosen));
  }, [reading, pathname, chosen]);

  if (offer === null) return null;
  const { locale, href } = offer;
  return (
    <p className="sticky bottom-0 z-40 border-t border-rule bg-paper px-4 text-center text-sm print:hidden" data-testid="language-offer">
      <a
        href={href}
        lang={LOCALES[locale].tag}
        hrefLang={LOCALES[locale].tag}
        className={`inline-flex items-center py-2 underline underline-offset-4 ${TAP_HEIGHT}`}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
          event.preventDefault();
          void chooseLanguage(locale).finally(() => window.location.assign(href));
        }}
      >
        {LOCALES[locale].offer}
      </a>
    </p>
  );
}
