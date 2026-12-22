import Link from "@/components/ui/Link";
import { GAME_PICTURE_BOX, GAME_SIDE_COLUMN } from "@/components/games/games.constants";
import type { ReactNode } from "react";

import { Paired } from "@/components/i18n/Paired";
import { currentSpeaker } from "@/lib/i18n/currentLocale";

import { GameFamily } from "@/components/games/GameFamily";
import { PlayButton } from "@/components/games/PlayButton";
import { PageTitle } from "@/components/layout/Headings";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CardArrow } from "@/components/ui/CardArrow";
import { PANEL_CLASS, SECTION_TITLE, STRETCHED_ROW } from "@/components/ui/ui.constants";
import { Suspense } from "react";

import { backgroundPath, familyPath, historyPath, joinQuery, myGamePath, playPath, rulesPath, setUpPath, standingsPath } from "@/lib/gomoku/slugs";
import { DAILY_PARAM } from "@/lib/puzzles/daily";
import { sizeWordIn } from "@/lib/puzzles/sizeWord";
import { puzzleRulesPage } from "@/lib/puzzles/puzzleRulesPage";
import { PUZZLE_KINDS, PUZZLE_SPECS, sizesOffered } from "@/lib/puzzles/puzzles.constants";
import type { PuzzleKind } from "@/lib/puzzles/puzzles.types";

import { dailyWordsPath } from "@/lib/puzzles/dailyWords/dailyAddress";
import { dailyLanguageOf } from "@/lib/puzzles/dailyWords/dailyPools";

import { DailyWordButtonsLive, DailyWordButtonsShell } from "./DailyWordButtonsLive";
import { WordSettingsPanel } from "./WordSettingsPanel";
import { PuzzleFastest } from "./PuzzleFastest";
import { PuzzlePlayOrResume } from "./PuzzlePlayOrResume";
import { PuzzlePoints } from "./PuzzlePoints";
import { GameTrail } from "@/components/games/GameTrail";
import { KumimojiShots } from "./KumimojiShots";
import { KumimojiTryIt } from "./KumimojiTryIt";
import { offeredLine } from "./offeredLine";
import { meikyuuWords, suidoWords, tobiishiWords } from "./mazeWords";
import { MeikyuuFrontProgress } from "./MeikyuuFrontProgress";
import { MeikyuuProgressLine } from "./MeikyuuProgressLine";

/**
 * A puzzle's front door, at /games/<slug>: what every puzzle's name leads to.
 *
 * The game page's shape with the halves a puzzle has not got left out: no
 * ladder, no record and no mosaic, because nobody stands anywhere at a
 * puzzle and no solve is kept yet (docs/plans/numbers/NUM-05). What is here
 * is what a reader came for — a picture, what it is, the way in, its family
 * and the way to the rest. Prerendered like the game page: a table, the
 * same for everybody, and nothing read from the database.
 */
export async function PuzzleFrontDoor({ kind }: { kind: PuzzleKind }) {
  const say = await currentSpeaker();
  const page = puzzleRulesPage(kind, say);
  const spec = PUZZLE_SPECS[kind];

  return (
    <Page>
      <SiteHeader />

      {/*
        THE BOXES ON THE RIGHT START BESIDE THE HEADER. The owner, 2026-09-24, with a
        game's page open: "move the RHS info area boxes higher. it's buried down
        the page (below the header), but it's important good data so should be
        flush next to header. This will give better balance." So the header is
        the top of the left column rather than a row of its own across the page,
        and from a laptop the side column stands level with it. On a phone it is
        one column in the same order as before: header, panels, then the side.
      */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {/*
            THE TRAIL, AS ON EVERY PAGE UNDER A GAME. The owner, 2026-09-25: "We don't
            show crumbs for the root game page, but show crumbs once drilled
            down. Just show the crumbs for all." Its rules, set-up and board say
            Games / name / …; this is the first step of that trail.
          */}
          <p className="text-xs text-muted" data-testid="game-crumb">
            <GameTrail game={{ label: page.title }} />
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start" data-testid="game-front-door" data-kind="puzzle">
            <div className={`${GAME_PICTURE_BOX} flex flex-col gap-2`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a static screenshot with no need of optimisation */}
              <img src={page.image} alt={say.say("pset.front.picture", { title: page.title })} className="w-full rounded-xl border border-rule" data-testid="game-picture" />
              {/* The one big Play, under the picture, as on every game's page; alone or a friend is chosen on the set-up. */}
              <Suspense fallback={<PlayButton href={setUpPath(kind)} />}>
                <PuzzlePlayOrResume kind={kind} />
              </Suspense>
              {dailyLanguageOf(kind) !== null ? (
                /* A word puzzle's word of the day at every length it offers, a button each (`DailyWordButtons`). */
                <Suspense fallback={<DailyWordButtonsShell kind={kind} framed={false} />}>
                  <DailyWordButtonsLive kind={kind} framed={false} />
                </Suspense>
              ) : kind === PUZZLE_KINDS.kuniate || kind === PUZZLE_KINDS.hachinosu ? (
                /* A Kuniate's day is three countries, one for each clue, and a Hachinosu's three hives, one for each language, so three links. */
                <div className="flex flex-col gap-1" data-testid="game-daily-ways">
                  {sizesOffered(kind).map((way) => (
                    <Link key={way} href={joinQuery(playPath(kind), `?size=${way}&level=${spec.defaultLevel}&${DAILY_PARAM}=1`)} className="text-center text-sm font-medium underline underline-offset-4" data-testid="game-daily" data-way={way}>
                      {say.say("pset.front.todaysWay", { way: sizeWordIn(way, kind, say) })}
                    </Link>
                  ))}
                </div>
              ) : spec.fixedLevels === true ? null : (
                /* The same puzzle for everybody today (`daily.ts`), at the usual size and level. A game of fixed levels has none: every level is the same for everybody every day, and the link only led to its set-up. */
                <Link
                  href={joinQuery(playPath(kind), `?size=${spec.defaultSize}&level=${spec.defaultLevel}&${DAILY_PARAM}=1`)}
                  className="text-center text-sm font-medium underline underline-offset-4"
                  data-testid="game-daily"
                >
                  {/* A card game has a deal, not a puzzle: today's deal, the same winnable one for everybody. */}
                  {say.say(spec.cards === true ? "pset.front.todaysDeal" : "pset.front.todaysPuzzle")}
                </Link>
              )}
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <PageTitle title={page.title} kanji={page.kanji}>
                <p className="text-sm font-medium">{page.tagline}</p>
              </PageTitle>
              <p className="text-xs text-muted italic">
                {page.from !== null ? (
                  <span className="mr-1.5 not-italic" aria-hidden="true" title={say.say("rules.from", { country: page.from.country })} data-testid="origin-flag" data-country={page.from.code}>
                    {page.from.flag}
                  </span>
                ) : null}
                {page.origin}
              </p>
              {/* Only where it says something: "Our version of Skyscrapers" under "Skyscrapers" does not. */}
              {page.inspiredBy !== undefined && page.inspiredBy !== page.title ? (
                <p className="text-xs text-muted" data-testid="inspired-by">
                  {say.say("pset.front.ourVersion", { name: page.inspiredBy })}
                </p>
              ) : null}
              {page.alsoKnownAs.length > 0 ? (
                <p className="text-xs text-muted" data-testid="also-known-as">
                  {say.say("rules.alsoKnownAs", { names: say.list(page.alsoKnownAs) })}
                </p>
              ) : null}
              <span className="text-xs text-muted">
                {offeredLine(kind, say)}
              </span>
              {/* A Suido's line above is the boards it makes; its fixed levels, which Play leads to first, are said beside it. */}
              {kind === PUZZLE_KINDS.suido ? (
                <span className="text-xs text-muted" data-testid="suido-levels-line">
                  {suidoWords(say.locale).copy.levelsLine}
                </span>
              ) : null}
              {kind === PUZZLE_KINDS.meikyuu ? (
                <>
                  <span className="text-xs text-muted" data-testid="meikyuu-levels-line">
                    {meikyuuWords(say.locale).copy.levelsLine}
                  </span>
                  {/* How many of each size are solved: every level is open, and this is what there is to finish. At request time, in a Suspense of its own, so the page stays prerendered. */}
                  <Suspense fallback={<MeikyuuProgressLine />}>
                    <MeikyuuFrontProgress />
                  </Suspense>
                </>
              ) : null}
              {kind === PUZZLE_KINDS.tobiishi ? (
                <span className="text-xs text-muted" data-testid="tobiishi-levels-line">
                  {tobiishiWords(say.locale).copy.levelsLine}
                </span>
              ) : null}
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
          <section className={`${PANEL_CLASS} flex flex-col gap-2`} data-testid="game-object">
            <h2 className={SECTION_TITLE}>
              <Paired en={say.say("rules.object")} kanji="目的" kanjiClassName="normal-case tracking-normal" inReadersLanguage />
            </h2>
            <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed">
              {page.object.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="pt-1 text-sm">
              <Link href={rulesPath(kind)} className="font-semibold underline-offset-2 hover:underline" data-testid="game-rules-link">
                <Paired en={say.say("pset.front.fullRules", { title: page.title })} kanji="規則" kanjiClassName="" inReadersLanguage /> →
              </Link>
            </p>
          </section>

          {/*
            KUMIMOJI SHOWS ITSELF: pictures of real play and a hand to try, in
            the reader's browser. The owner, 2026-09-28: "update and improve the
            landing page for the game… Provide screenshots and do some cool
            things." Both are static or browser-only, so the page stays
            prerendered and costs nothing per view.
          */}
          {kind === PUZZLE_KINDS.kumimoji ? (
            <>
              <KumimojiShots />
              <KumimojiTryIt />
            </>
          ) : null}
          </div>
        </div>

        <aside className={`${GAME_SIDE_COLUMN} flex w-full flex-col gap-4`}>
          {/* Request time, in a component of its own holding a `connection()`, like the game ladder. */}
          {/* The leaderboard first, where a reader looks first (the owner: "so prominent and easy to read"), and the fastest times under it. */}
          <Suspense fallback={null}>
            <PuzzlePoints kind={kind} title={page.title} />
          </Suspense>
          <Suspense fallback={null}>
            <PuzzleFastest kind={kind} title={page.title} />
          </Suspense>

          {/* A game with languages and word lists names each here, with its own set-up and tables (`WordSettingsPanel`). */}
          <WordSettingsPanel game={kind} />

          <GameFamily variant={kind} />

          <nav className={`${PANEL_CLASS} flex flex-col gap-1 text-sm`} data-testid="game-facets">
            <h2 className={SECTION_TITLE}>
              <Paired en={say.say("pset.front.moreHeading")} kanji="一覧" kanjiClassName="normal-case tracking-normal" inReadersLanguage />
            </h2>
            <div className="-mx-2 flex flex-col">
              <Facet href={rulesPath(kind)}>
                <Paired en={say.say("pset.front.rules")} kanji="規則" kanjiClassName="opacity-70" inReadersLanguage />
              </Facet>
              <Facet href={standingsPath(kind)} testId="facet-standings">
                <Paired en={say.say("pset.fast.heading")} kanji="最速" kanjiClassName="opacity-70" inReadersLanguage />
              </Facet>
              <Facet href={historyPath(kind)} testId="facet-record">
                <Paired en={say.say("pset.rec.allSolves")} kanji="棋譜" kanjiClassName="opacity-70" inReadersLanguage />
              </Facet>
              <Facet href={myGamePath(kind)} testId="facet-me">
                {kind === "gomoji" || kind === "gomojiKana" || kind === "gomojiMot" || kind === "gomojiWort" || kind === "gomojiPop" ? (
                  <>
                    <Paired en={say.say("pset.front.yourWords")} kanji="言葉" kanjiClassName="opacity-70" inReadersLanguage />
                  </>
                ) : (
                  <>
                    <Paired en={say.say("pset.me.yourSolves")} kanji="自分の解" kanjiClassName="opacity-70" inReadersLanguage />
                  </>
                )}
              </Facet>
              {dailyLanguageOf(kind) !== null ? (
                <Facet href={dailyWordsPath(kind)} testId="facet-daily">
                  <Paired en={say.say("pset.front.pastDaily")} kanji="過去の言葉" kanjiClassName="opacity-70" inReadersLanguage />
                </Facet>
              ) : null}
              <Facet href={familyPath(kind)} testId="facet-family">
                <Paired en={say.say("puzzle.way.family")} kanji="同族" kanjiClassName="opacity-70" inReadersLanguage />
              </Facet>
              <Facet href={backgroundPath(kind)} testId="facet-background">
                <Paired en={say.say("pset.front.background")} kanji="背景" kanjiClassName="opacity-70" inReadersLanguage />
              </Facet>
            </div>
          </nav>

          {page.wikipedia !== null ? (
            <p className="text-xs text-muted">
              <a href={page.wikipedia} target="_blank" rel="noreferrer noopener" className="underline-offset-2 hover:underline" data-testid="wikipedia-link">
                {say.say("rules.wikipedia", { game: page.inspiredBy ?? page.title })}
              </a>
            </p>
          ) : null}
        </aside>
      </div>
    </Page>
  );
}

function Facet({ href, children, testId }: { href: string; children: ReactNode; testId?: string }) {
  return (
    <Link href={href} data-card-link="" className={`${STRETCHED_ROW} flex items-center justify-between gap-2 rounded-md px-2 py-1 underline-offset-2 hover:underline`} data-testid={testId}>
      <span>{children}</span>
      <CardArrow className="size-6" />
    </Link>
  );
}
