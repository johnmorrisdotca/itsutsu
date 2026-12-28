"use client";

import { useSearchParams } from "next/navigation";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { addressFor, isOpenPage } from "@/lib/i18n/addresses";
import { chooseLanguage } from "@/lib/i18n/chooseLanguage";
import type { LanguageOption } from "@/lib/i18n/i18n.types";
import { useSitePathname } from "@/lib/stranger/useSitePathname";

/**
 * The languages the site speaks, in the colophon.
 *
 * Links, not a select, for the reason the tab strip gives: a link can be
 * opened, shared and gone back from. On an open page each one goes to the same
 * page at that language's address; on a page with one address it goes to the
 * page itself. Pressing one also remembers the choice (`chooseLanguage`): the
 * cookie, and the account of a member.
 *
 * PLAIN ANCHORS, NOT `next/link`, AND THAT IS THE WHOLE BUG. On 0.126.0 in
 * production it was impossible to change back to English from Japanese.
 *
 * With a `Link` the click is a client-side navigation, and the App Router
 * answers out of its own client cache, which holds what it rendered BEFORE the
 * language changed: the reader is shown the old one, and the further they
 * click the more stuck they look. A language is a property of the whole
 * document, not of one route transition, so a full navigation is the honest
 * thing rather than a workaround: every cached payload is discarded and the
 * next page is rendered by the server in the language just chosen. It costs
 * one page load, on the one action where a reader is expecting the whole site
 * to change.
 *
 * The whole query is carried across, so changing language on a narrowed page
 * does not quietly un-narrow it — a filter dropped by a link is the same
 * fault as a count that leads to the wrong set of games.
 *
 * Each language names itself. "Español", not "Spanish": the one word a
 * reader looking for their own language can pick out is the one written in
 * it.
 */
export function LanguagePicker({
  options,
  current,
  label,
  testId = "language-picker",
  onChoose,
}: {
  options: readonly LanguageOption[];
  /** The locale the page was rendered in. */
  current: string;
  /** "Language", in the reader's own language. */
  label: string;
  /** The footer's is `language-picker`; the account menu's copy says it is its own. */
  testId?: string;
  /**
   * What to do once the choice is remembered, where the picker sits on a page
   * with one address inside something that must survive the change: the
   * account menu, which refreshes the router instead of loading the page.
   */
  onChoose?: () => void;
}) {
  const pathname = useSitePathname();
  const params = useSearchParams();
  const say = usePageTranslations();

  if (options.length < 2) return null;

  return (
    <nav aria-label={label} className="flex flex-wrap items-baseline gap-x-2" data-testid={testId}>
      <span className="sr-only">{label}</span>
      {options.map((option) => {
        const here = option.locale === current;
        if (here) {
          return (
            <span
              key={option.locale}
              lang={option.tag}
              aria-current="true"
              data-testid="language-option"
              data-locale={option.locale}
              data-current="true"
              className="font-semibold text-ink-soft"
            >
              {option.endonym}
            </span>
          );
        }
        const query = params.toString();
        const href = addressFor(option.locale, query === "" ? pathname : `${pathname}?${query}`);
        return (
          <a
            key={option.locale}
            href={href}
            onClick={(event) => {
              // A modified click asks for a new tab; leave it to the browser.
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
              chooseLanguage(option.locale);
              // An open page has an address to go to, and the link takes the reader there; any other is the same page, drawn again.
              if (onChoose && !isOpenPage(pathname)) {
                event.preventDefault();
                onChoose();
              }
            }}
            hrefLang={option.tag}
            lang={option.tag}
            title={say.pairName(option.english, "").text}
            data-testid="language-option"
            data-locale={option.locale}
            data-current="false"
            className="underline-offset-4 hover:underline"
          >
            {option.endonym}
          </a>
        );
      })}
    </nav>
  );
}
