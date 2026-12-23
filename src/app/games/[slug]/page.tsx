import { withWords } from "@/components/i18n/PageWords";
import { RealGamesMosaic } from "@/components/games/RealGamesMosaic";
import { GAME_PICTURE_BOX, GAME_SIDE_COLUMN } from "@/components/games/games.constants";
import type { Metadata } from "next";
import Link from "@/components/ui/Link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { GameFamily } from "@/components/games/GameFamily";
import { GameLadder } from "@/components/games/GameLadder";
import { IpBoard } from "@/components/points/IpBoard";
import { scopeOfGame } from "@/lib/points/ipBoards";
import { GamePlayOrContinue } from "@/components/games/GamePlayOrContinue";
import { PlayButton } from "@/components/games/PlayButton";
import { PlayedHere } from "@/components/games/PlayedHere";
import { PageTitle } from "@/components/layout/Headings";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CardArrow } from "@/components/ui/CardArrow";
import { BUTTON_BASE, BUTTON_QUIET, PANEL_CLASS, SECTION_TITLE, STRETCHED_ROW } from "@/components/ui/ui.constants";
import { PuzzleFrontDoor } from "@/components/puzzles/PuzzleFrontDoor";
import { PartyFrontDoor } from "@/components/party/PartyFrontDoor";
import { CasualFrontDoor } from "@/components/casual/CasualFrontDoor";
import { HOUSEKI_FAMILY_TITLE, HousekiFamilyPage } from "@/components/houseki/HousekiFamilyPage";
import { HousekiFrontDoor } from "@/components/houseki/HousekiFrontDoor";
import { HOUSEKI_FAMILY_KEY } from "@/lib/houseki/houseki.constants";
import { casualFamilyTitle, CasualFamilyPage } from "@/components/casual/CasualFamilyPage";
import { CASUAL_FAMILY_KEY } from "@/lib/casual/casual.constants";
import { EVERY_GAME_KEY, gameCopyOf } from "@/lib/catalogue/gameKeys";
import {
  backgroundPath,
  casualKindFor,
  housekiKindFor,
  familyPath,
  historyPath,
  myGamePath,
  partyKindFor,
  passAndPlayPath,
  playPath,
  puzzleFor,
  rulesPath,
  setUpPath,
  slugFor,
  standingsPath,
  variantFor,
} from "@/lib/gomoku/slugs";
import { currentSpeaker } from "@/lib/i18n/currentLocale";
import { Paired } from "@/components/i18n/Paired";
import { rulesPageFor } from "@/lib/learn/rulesPage";
import { partyTableFor } from "@/components/party/partyTables";
import type { RuleVariant } from "@/lib/gomoku/gomoku.types";
import { GameTrail } from "@/components/games/GameTrail";

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  // Karakuri's family page answers here too, at /games/karakuri (`CasualFamilyPage`).
  const say = await currentSpeaker();
  if (slug === CASUAL_FAMILY_KEY) return { title: casualFamilyTitle(say) };
  if (slug === HOUSEKI_FAMILY_KEY) return { title: HOUSEKI_FAMILY_TITLE };
  const copy = gameCopyOf(variantFor(slug) ?? puzzleFor(slug) ?? partyKindFor(slug) ?? casualKindFor(slug) ?? housekiKindFor(slug) ?? "", say.locale);
  if (copy === null) return { title: say.say("gamepages.games") };
  return { title: say.pairsWithKanji ? `${copy.label} ${copy.kanji}` : copy.label, description: copy.tagline };
}

export function generateStaticParams() {
  // The puzzles and the party games have front doors at the same address shape as the games, and Karakuri's family page is answered here as well.
  return [...EVERY_GAME_KEY.map((variant) => ({ slug: slugFor(variant) })), { slug: CASUAL_FAMILY_KEY }, { slug: HOUSEKI_FAMILY_KEY }];
}

/**
 * THE GAME. /games/<slug>, and the front door every game's name leads to.
 *
 * A game used to be spread across four namespaces — /games/<slug> was a board,
 * /rules/<slug> was what it is, /history/<slug> was what had been played of it
 * and /champions/<slug> was who was best at it — and a reader who arrived at
 * any one of them had to already know the other three existed. The rules page
 * had become the de-facto front door, because that is where `GameName` sent
 * everybody, and it grew a ladder and a record panel to cope. That was the
 * right fix under the old addresses and the wrong shape: a document was doing
 * a hub's job.
 *
 * So the hub is the game itself, and the document, the record, the ladder and
 * the board are facets one segment under it. This page's whole job is to be
 * the place from which the errand can be finished, whatever the errand was.
 *
 * PRERENDERED, AND THE REASON MATTERS. `generateStaticParams` with no `export
 * const dynamic` means the shell of all forty of these is built ahead of time,
 * which is right for what a game IS — the same for everybody, and readable
 * without a session. Nothing on this page may read the database outside the
 * two panels below, each of which is a component of its own holding a
 * `connection()`. A database read out here asks at build time a question only
 * a running site can answer: it killed the build on /rules/drop-four once and
 * nothing deployed at all.
 */
async function GamePage({ params }: PageProps<"/games/[slug]">) {
  const { slug } = await params;
  // The family of the casual games has no game at home that its page could be under, so its page is answered here (`CasualFamilyPage`).
  if (slug === CASUAL_FAMILY_KEY) return <CasualFamilyPage />;
  // And Houseki's, for the same reason (`HousekiFamilyPage`).
  if (slug === HOUSEKI_FAMILY_KEY) return <HousekiFamilyPage />;
  /*
   * A puzzle first: it has a front door of its own shape, with no ladder, no
   * record and no board — see `PuzzleFrontDoor`, and docs/plans/numbers for
   * why a puzzle is a kind of its own rather than a variant.
   */
  const puzzle = puzzleFor(slug);
  if (puzzle !== null) return <PuzzleFrontDoor kind={puzzle} />;
  /*
   * A party game likewise: a table round one device, with no ladder and no
   * record either — see `PartyFrontDoor`, and docs/plans/party-games for why
   * it is a kind of its own.
   */
  const party = partyKindFor(slug);
  if (party !== null) return <PartyFrontDoor kind={party} />;
  /*
   * And a casual game: Karakuri's eight, played alone a level at a time and
   * kept only in the browser — see `CasualFrontDoor`, and
   * docs/plans/casual-games for why it is a kind of its own.
   */
  const casual = casualKindFor(slug);
  if (casual !== null) return <CasualFrontDoor kind={casual} />;
  /*
   * And a Houseki game: a gem or stone puzzle played alone a level at a time, whose
   * won levels earn points — see `HousekiFrontDoor`, and docs/plans/houseki.
   */
  const houseki = housekiKindFor(slug);
  if (houseki !== null) return <HousekiFrontDoor kind={houseki} />;
  const variant = variantFor(slug);
  if (variant === null) notFound();
  const say = await currentSpeaker();
  const page = rulesPageFor(variant, say);
  /* The game's name as this reader says it: the kanji alone for Japanese, so a sentence about it reads in one language. */
  const gameName = say.pairName(page.title, page.kanji).text;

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
            <GameTrail game={{ label: gameName }} />
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start" data-testid="game-front-door">
            {/*
              The picture is part of what this page is for. A name and a tagline
              tell a reader what a game is called; a board mid-game tells them
              whether they want to play it, which is the question they actually
              arrived with. eslint-disable: a static screenshot, already sized, with
              nothing for the optimiser to do.
            */}
            <div className={`${GAME_PICTURE_BOX} flex flex-col gap-2`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a static screenshot with no need of optimisation */}
              <img
                src={page.image}
                alt={say.say("gamepages.pictureAlt", { game: gameName })}
                className="w-full rounded-xl border border-rule"
                data-testid="game-picture"
              />
              {/*
                Two different intentions, and the site has always had both — but
                they were the wrong way round. The loud one was "Play", which
                lands straight on a board, and a board is a game the moment a
                stone goes down: the mirror writes it as a hot-seat game without
                anybody settling anything. So somebody wanting a game against a
                person pressed the loud button and arrived somewhere that had
                already started.

                The fault was never that the wrong button was loud. It was that
                the word Play was attached to the thing that does not start a
                game, and a quieter lie is still a lie. So Play now leads where
                the word means: to setting a game up, and then to a game.

                The board keeps its place and gets an honest name. It is how you
                meet one of the games nobody has played yet, and how two people
                at one screen play, and both of those are worth having — they
                were only ever mislabelled. Naming them makes the old argument
                here true rather than refuted: two ways onto a board IS fine,
                once the two say which they are.
              */}
              {/* Play, or Continue and New game where the member has a game of this going (`GamePlayOrContinue`). */}
              <Suspense fallback={<PlayButton href={setUpPath(variant)} />}>
                <GamePlayOrContinue variant={variant} />
              </Suspense>
              <Link href={playPath(variant)} className={`${BUTTON_BASE} ${BUTTON_QUIET} w-full`} data-testid="game-play">
                <Paired en={say.say("gamepages.practiceBoard")} kanji="試し打ち" />
              </Link>
              {/*
                A GAME FOR THE WHOLE TABLE, where the game has one: Chinese
                Checkers for two to six, passed round one device, Pair Go, two
                teams of two, and Halma for four. A third way on, and said as such — not Play,
                which sets up a game between two seats. Each table's offer knows
                its own kept game, so each is its own component (`PARTY_TABLES`).
              */}
              <PartyTableOffer variant={variant} />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <PageTitle title={page.title} kanji={page.kanji}>
                <p className="text-sm font-medium">{page.tagline}</p>
              </PageTitle>
              <p className="text-xs text-muted italic">
                {page.from !== null ? (
                  <span
                    className="mr-1.5 not-italic"
                    aria-hidden="true"
                    title={say.say("gamepages.fromCountry", { country: page.from.country })}
                    data-testid="origin-flag"
                    data-country={page.from.code}
                  >
                    {page.from.flag}
                  </span>
                ) : null}
                {page.origin}
              </p>
              {page.alsoKnownAs.length > 0 ? (
                <p className="text-xs text-muted" data-testid="also-known-as">
                  {say.say("gamepages.alsoKnownAs", { names: say.joined(page.alsoKnownAs) })}
                </p>
              ) : null}
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
          {/*
            What the game IS, in the two lines that answer it, with the whole
            document one click on. The rules used to be this page; the summary
            is here so that "what is this" is answered without a click, and the
            page it came from is still where a reader goes to settle a question.
          */}
          <section className={`${PANEL_CLASS} flex flex-col gap-2`} data-testid="game-object">
            <h2 className={SECTION_TITLE}>
              <Paired en={say.say("gamepages.objective")} kanji="目的" kanjiClassName="font-mincho normal-case tracking-normal" />
            </h2>
            <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed">
              {page.object.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="pt-1 text-sm">
              <Link href={rulesPath(variant)} className="font-semibold underline-offset-2 hover:underline" data-testid="game-rules-link">
                {say.say("gamepages.fullRules", { game: gameName })}{say.pairsWithKanji ? <span className="font-mincho"> 規則</span> : null} →
              </Link>
            </p>
          </section>

          {/*
            Deferred to request time, in a component of its own, for the reason
            written at the top of this file. It shows nothing at all to a
            reader with no session.
          */}
          <Suspense fallback={null}>
            <PlayedHere variant={variant} title={gameName} />
          </Suspense>

          </div>
        </div>

        <aside className={`${GAME_SIDE_COLUMN} flex w-full flex-col gap-4`}>
          {/*
            The ladder: who is best at it, where everybody stands, where the
            reader stands, and the way on to the whole of it at
            /games/<slug>/standings.

            IN THE SIDE COLUMN, which is the ticket the owner raised about it — it
            sat under the rules and the record, below the fold, on the one page
            whose job is to answer an errand without a click. A leaderboard
            belongs beside the page, in the reduced form a side column can
            carry; `GameLadder` shows rank, player and rating, and the full
            table is one link away.
          */}
          <Suspense fallback={null}>
            <GameLadder variant={variant} title={gameName} />
          </Suspense>

          {/*
            AND WHO HAS WON THE MOST HERE: this game's IP board, all time, this
            month and this week, one under another in this column. The owner, 2026-09-25: "EVERY game in every family is also going
            to have a Leaderboard. So IP matters." The ladder is who is best; this
            is who has won most, and the two need not agree.
          */}
          <Suspense fallback={null}>
            <IpBoard scope={scopeOfGame(variant)} title={gameName} playHref={setUpPath(variant)} stacked />
          </Suspense>

          {/* The game made of its own games: see `RealGamesMosaic`. A panel of its own, holding its own `connection()`. */}
          <Suspense fallback={null}>
            <RealGamesMosaic variant={variant} />
          </Suspense>

          {/*
            Pure, so no Suspense and no request-time boundary: a family is a
            table in `families.ts` and is the same for everybody. It prerenders
            with the rest, which is what a page's static half is for.
          */}
          <GameFamily variant={variant} />

          <nav className={`${PANEL_CLASS} flex flex-col gap-1 text-sm`} data-testid="game-facets">
            <h2 className={SECTION_TITLE}>
              <Paired en={say.say("gamepages.moreOnThis")} kanji="一覧" kanjiClassName="font-mincho normal-case tracking-normal" />
            </h2>
            {/*
              Every facet of this game, named once, so that nothing about it is
              reachable only by knowing an address. A reader who came for one
              of these can see the other six.
            */}
            <div className="-mx-2 flex flex-col">
              <Facet href={rulesPath(variant)}>
                <Paired en={say.say("gamepages.rules")} kanji="規則" kanjiClassName="font-mincho opacity-70" />
              </Facet>
              <Facet href={historyPath(variant)} testId="facet-history">
                <Paired en={say.say("gamepages.gameHistory")} kanji="棋譜" kanjiClassName="font-mincho opacity-70" />
              </Facet>
              <Facet href={myGamePath(variant)} testId="facet-me">
                <Paired en={say.say("gamepages.yourGamesOf")} kanji="自分の棋譜" kanjiClassName="font-mincho opacity-70" />
              </Facet>
              <Facet href={standingsPath(variant)} testId="facet-standings">
                <Paired en={say.say("gamepages.leaderboard")} kanji="番付" kanjiClassName="font-mincho opacity-70" />
              </Facet>
              <Facet href={familyPath(variant)} testId="facet-family">
                <Paired en={say.say("gamepages.family")} kanji="同族" kanjiClassName="font-mincho opacity-70" />
              </Facet>
              <Facet href={backgroundPath(variant)} testId="facet-background">
                <Paired en={say.say("gamepages.background")} kanji="背景" kanjiClassName="font-mincho opacity-70" />
              </Facet>
            </div>
          </nav>

          {page.wikipedia !== null ? (
            <p className="text-xs text-muted">
              {/*
                Somewhere outside this site that can contradict us. A page about
                a game is only worth trusting if it can be checked.
              */}
              <a
                href={page.wikipedia}
                target="_blank"
                rel="noreferrer noopener"
                className="underline-offset-2 hover:underline"
                data-testid="wikipedia-link"
              >
                {say.say("gamepages.wikipedia", { game: gameName })}
              </a>
            </p>
          ) : null}
        </aside>
      </div>
  </Page>
  );
}

/**
 * One facet in the "More on this game" panel: a whole row that opens, wearing the
 * arrow every row that opens carries. Six words in a column said nothing
 * about being anything but words; a row that shades under the pointer with a
 * chevron at its end is a list of places, which is what this is. The Link is
 * the row, so it carries the mark itself — see STRETCHED_HOST in
 * ui.constants.ts.
 */
function Facet({ href, children, testId }: { href: string; children: ReactNode; testId?: string }) {
  return (
    <Link
      href={href}
      data-card-link=""
      className={`${STRETCHED_ROW} flex items-center justify-between gap-2 rounded-md px-2 py-1 underline-offset-2 hover:underline`}
      data-testid={testId}
    >
      <span>{children}</span>
      <CardArrow className="size-6" />
    </Link>
  );
}

/** The way to a game's pass-and-play table, where it has one (`PARTY_TABLES`). */
function PartyTableOffer({ variant }: { variant: RuleVariant }) {
  const table = partyTableFor(variant);
  if (table === null) return null;
  const { Offer } = table;
  return <Offer href={passAndPlayPath(variant)} />;
}

export default withWords("games/[slug]", GamePage);
