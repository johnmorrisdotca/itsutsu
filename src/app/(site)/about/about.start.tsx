import type { Say } from "@/lib/i18n/messages.types";
import Link from "@/components/ui/Link";

import { FigureTable } from "@/components/about/FigureTable";
import { StepFlow } from "@/components/about/StepFlow";
import { GAME_FAMILIES } from "@/lib/gomoku/families";
import { RULE_VARIANT_LIST } from "@/lib/gomoku/gomoku.constants";
import { ACTIVE_GAME_LIMIT } from "@/lib/history/activeGames";
import { SITE_NAME } from "@/lib/i18n/siteName";
import { CONTACT_ADDRESS } from "@/lib/mail/mail.constants";
import { BOT_TIER_LIST } from "@/lib/gomoku/opponent.constants";

import { ABOUT_CHAPTERS } from "./about.chapters";
import type { AboutSection } from "./about.constants";
import { catalogueCounts } from "./about.games";
import { MailTo, rich } from "./about.links";
import { SITE_PAGES } from "./about.pages";

/**
 * GETTING STARTED: what a game here is like from the first click to the
 * ladder, where everything lives, and what "beta" means for the reader.
 *
 * The rest of the page is history and reasons, and a newcomer had to read
 * three chapters of it to learn what they would actually do here. This chapter
 * answers that first, in pictures. The counts are read from the catalogue and
 * the open-or-not column from the gate itself (see `about.pages.ts`).
 */

const aGame = (say: Say) => (
  <StepFlow
    label={say("about.how.stepsLabel")}
    steps={[
      {
        title: say("about.how.choose"),
        kanji: "選ぶ",
        body: say("about.how.chooseBody", { ...catalogueCounts(say), families: say.number(GAME_FAMILIES.length) }),
      },
      { title: say("about.how.setUp"), kanji: "設定", body: say("about.how.setUpBody") },
      { title: say("about.how.seat"), kanji: "着席", body: say("about.how.seatBody", { bots: String(BOT_TIER_LIST.length) }) },
      { title: say("about.how.play"), kanji: "対局", body: say("about.how.playBody") },
      { title: say("about.how.file"), kanji: "棋譜", body: say("about.how.fileBody") },
      { title: say("about.how.climb"), kanji: "番付", body: say("about.how.climbBody") },
    ]}
    caption={say("about.how.stepsCaption", { limit: String(ACTIVE_GAME_LIMIT) })}
  />
);

const whereThingsAre = (say: Say) => (
  <FigureTable
    head={[say("about.how.pageHead"), say("about.how.forHead"), say("about.how.noInviteHead")]}
    rows={SITE_PAGES.map((page) => [
      <span key={page.path} className="whitespace-nowrap">
        <Link href={page.path} className="underline decoration-rule underline-offset-2">
          {say.pairName(say(page.name), page.kanji).text}
        </Link>{" "}
        {say.pairsWithKanji ? <span className="font-mincho text-xs opacity-70">{page.kanji}</span> : null}
      </span>,
      <span key={`${page.path}-what`} className="text-muted">
        {say(page.what)}
      </span>,
      say(page.open ? "about.page.open" : "about.page.members"),
    ])}
    caption={say("about.how.where")}
  />
);

/** The site as it stands: beta, free, invitation. Every row is a fact a reader can check by trying. */
const theTerms = (say: Say) => (
  <FigureTable
    head={["", say("about.how.terms", { site: SITE_NAME })]}
    rows={[
      [say("about.how.stage"), say("about.how.stageBody")],
      [say("about.how.price"), say("about.how.priceBody")],
      [say("about.how.gettingIn"), say("about.how.gettingInBody")],
      [say("about.how.games"), say("about.how.gamesBody", catalogueCounts(say))],
      [say("about.how.open"), say("about.how.openBody", { limit: String(ACTIVE_GAME_LIMIT) })],
      [say("about.how.botsRow"), say("about.how.botsRowBody", { bots: String(BOT_TIER_LIST.length) })],
    ]}
    caption={say("about.how.termsCaption")}
  />
);

export const howItWorksSection = (say: Say): AboutSection => ({
  id: "how",
  title: say("about.how.title"),
  chapter: ABOUT_CHAPTERS.start,
  kanji: "一局の流れ",
  paragraphs: [rich(say, "about.how.a", { games: RULE_VARIANT_LIST.length }), rich(say, "about.how.b"), rich(say, "about.how.c")],
  figures: { 0: aGame(say), 2: whereThingsAre(say) },
});

export const betaSection = (say: Say): AboutSection => ({
  id: "beta",
  title: say("about.beta.title"),
  chapter: ABOUT_CHAPTERS.start,
  kanji: "試験公開",
  paragraphs: [
    rich(say, "about.beta.a"),
    rich(say, "about.beta.b", {}, { mail: <MailTo address={CONTACT_ADDRESS} /> }),
    rich(say, "about.beta.c"),
  ],
  figures: { 0: theTerms(say) },
});
