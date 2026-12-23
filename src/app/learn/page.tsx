import Link from "@/components/ui/Link";

import { GameThumb } from "@/components/games/GameThumb";
import { PageTitle } from "@/components/layout/Headings";
import { Tabs } from "@/components/ui/Tabs";
import { GAMES_TABS } from "@/lib/catalogue/gamesTabs";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CardArrow } from "@/components/ui/CardArrow";
import { PANEL_CLASS, STRETCHED_CARD } from "@/components/ui/ui.constants";
import { RULE_VARIANT_DISPLAY } from "@/lib/gomoku/variants.constants";
import { currentSpeaker } from "@/lib/i18n/currentLocale";
import { Paired } from "@/components/i18n/Paired";
import { cubeGuideCopy } from "@/lib/learn/cubeMethod";
import { GUIDES, guideWords } from "@/lib/learn/strategy";

export async function generateMetadata() {
  return { title: (await currentSpeaker()).say("learn.pageTitle") };
}

/**
 * The strategy guides, one card each, with the games they cover.
 *
 * This page's own address did not move when Learn left the navigation. Only
 * the way in did: it is offered from /games now, where a reader has just met a
 * game, rather than costing a word of chrome on every page of the site.
 */
export default async function LearnIndexPage() {
  /*
   * `nav.learn` names this heading now rather than a row in the bar. The
   * phrase went looking for a home when the bar lost its Learn entry — the
   * dead-phrase gate said so, correctly — and this is where the word is
   * actually said, so it is where the key belongs. The heading was printing
   * "Learn" untranslated to every reader until it got one.
   */
  const say = await currentSpeaker();
  const CUBE_GUIDE_COPY = cubeGuideCopy(say);
  return (
    <Page>
      <SiteHeader />
      {/*
        A TAB OF GAMES, drawn as one: the Games heading and strip with the
        learning shelf open (`GAMES_TABS`). The shelf's own name is the tab.
      */}
      <PageTitle title={say.say("nav.games")} kanji="種目" />
      <Tabs tabs={GAMES_TABS} active="learn" base="/games" label={say.say("learn.tabsLabel")} />
      <p className="text-sm text-muted">
        {say.say("learn.lead", { learn: say.say("nav.learn") })}
      </p>
      <ul className="grid gap-3 sm:grid-cols-2" data-testid="learn-index">
        {GUIDES.map((guide) => {
          const words = guideWords(guide, say);
          return (
          <li key={guide.slug}>
            {/* A whole-card link, with the arrow every card that opens carries. */}
            <Link
              href={`/learn/${guide.slug}`}
              data-card-link=""
              className={`${PANEL_CLASS} ${STRETCHED_CARD} flex h-full items-center justify-between gap-3`}
            >
              {/* The game the guide is first about, drawn as its card on /games draws it (the owner: "doesn't have the matching image in the block"). */}
              <GameThumb variant={guide.variants[0]} size="regular" />
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="flex items-baseline gap-2 font-semibold">
                  <Paired en={words.title} kanji={guide.kanji} kanjiClassName="text-xs font-normal opacity-70" />
                </span>
                <span className="text-xs text-muted">{words.summary}</span>
                <span className="text-[0.65rem] text-muted">
                  {guide.variants.map((variant) => say.pairName(RULE_VARIANT_DISPLAY[variant].label, RULE_VARIANT_DISPLAY[variant].kanji).text).join(" · ")}
                </span>
              </span>
              <CardArrow />
            </Link>
          </li>
          );
        })}
        {/* The cube's method: a guide of its own (`/learn/cube`), not a strategy for a game of two. */}
        <li>
          <Link href="/learn/cube" data-card-link="" className={`${PANEL_CLASS} ${STRETCHED_CARD} flex h-full items-center justify-between gap-3`} data-testid="learn-cube">
            <GameThumb variant="cube" size="regular" />
            <span className="flex min-w-0 flex-1 flex-col gap-2">
              <span className="flex items-baseline gap-2 font-semibold">
                <Paired en={CUBE_GUIDE_COPY.title} kanji={CUBE_GUIDE_COPY.kanji} kanjiClassName="text-xs font-normal opacity-70" />
              </span>
              <span className="text-xs text-muted">{CUBE_GUIDE_COPY.lead}</span>
            </span>
            <CardArrow />
          </Link>
        </li>
      </ul>
  </Page>
  );
}
