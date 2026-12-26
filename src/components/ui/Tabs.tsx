"use client";

import Link from "@/components/ui/Link";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import type { Paired } from "@/lib/i18n/i18n.types";

import { FOCUS_RING } from "./ui.constants";
import { readyMark, useHydrated } from "@/lib/ui/hydrated";
import { tabHref, type Tab } from "@/lib/ui/tabs";

/**
 * A tab's name, in the reader's script.
 *
 * A tab's label and its kanji are the same word twice, so `pairName` is
 * exactly the right question to have asked: a Japanese reader gets the kanji
 * as the tab's name and nothing after it, an English reader gets the pair
 * exactly as before. A tab with no kanji stays English for everybody, which
 * is the honest answer until somebody writes one.
 */
function TabName({ shown }: { shown: Paired }) {
  return (
    <>
      {shown.text}
      {shown.kanji !== null ? (
        <span className="font-mincho text-xs text-muted">{shown.kanji}</span>
      ) : null}
    </>
  );
}

/**
 * One page's sections, one at a time.
 *
 * Links rather than buttons, because the open tab is in the address: it can
 * be shared, opened in a new tab, and it survives a reload. That also means
 * the page renders only the section being read, which is the point — a
 * player's record from three sites is three long tables and nobody wants all
 * of them at once.
 *
 * ON A PHONE THE STRIP WRAPS, so every tab is in view. It used to scroll
 * sideways, which hid the last tabs past the edge with nothing saying they
 * were there — the owner, 2026-09-25, at My games on a phone with Pass and play cut
 * in half and Puzzles gone: "you didn't think of MOBILE!!!" From the small
 * breakpoint up it is one row, as before.
 *
 * A lone tab is still drawn. It used to be suppressed as pointless, which
 * made a page with one section a different-looking page from the same page
 * with two — and the section that is always there is exactly the one worth
 * naming.
 */
export function Tabs({
  tabs,
  active,
  base,
  label,
}: {
  tabs: readonly Tab[];
  active: string;
  /** The page's own address, with no query on it. */
  base: string;
  /** What the set of tabs is, for a reader who cannot see them. */
  label: string;
}) {
  const say = usePageTranslations();
  /*
   * Marked, because a tab is a link a spec clicks to reach a page's bare
   * address — and a click in the moment before React attaches is a whole
   * document load rather than the client navigation a reader gets.
   */
  const hydrated = useHydrated();
  if (tabs.length === 0) return null;
  return (
    /*
      Flush with the page, not 4px past it on each side: the rule under the
      tabs is the widest line on /about, /admin and a player's page, and a
      negative margin made those three pages 1,032 pixels wide against every
      other page's 1,024 (e2e/page-width.spec.ts). The list's own padding keeps
      the first tab's focus ring inside the scroll box.
    */
    <nav aria-label={label} className="sm:overflow-x-auto select-none" data-testid="tabs" {...readyMark(hydrated)}>
      <ul className="flex min-w-full flex-wrap gap-x-1 border-b border-rule px-1 sm:flex-nowrap">
        {tabs.map((tab) => {
          const open = tab.key === active;
          return (
            <li key={tab.key}>
              <Link
                href={tabHref(base, tabs, tab.key)}
                scroll={false}
                aria-current={open ? "page" : undefined}
                data-testid="tab"
                data-tab={tab.key}
                data-open={open ? "true" : "false"}
                className={`${FOCUS_RING} -mb-px flex items-baseline gap-1.5 border-b-2 px-3 py-2 text-sm whitespace-nowrap transition-colors ${
                  open
                    ? "border-ink font-semibold text-ink"
                    : "border-transparent text-muted hover:border-rule-strong hover:text-ink-soft"
                }`}
              >
                <TabName shown={say.pairName(tab.label, tab.kanji ?? "")} />
                {tab.count !== undefined ? (
                  <span
                    className={`self-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                      tab.count > 0 ? "bg-ink text-paper" : "bg-rule/70 text-muted"
                    }`}
                    data-testid="tab-count"
                  >
                    {tab.count}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
