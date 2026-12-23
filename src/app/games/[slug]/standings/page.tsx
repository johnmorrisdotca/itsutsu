import { withWords } from "@/components/i18n/PageWords";
import Link from "@/components/ui/Link";
import { notFound } from "next/navigation";

import { PageTitle } from "@/components/layout/Headings";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PlayerActions } from "@/components/players/PlayerActions";
import { StandingsTable } from "@/components/players/Standings";
import { PANEL_CLASS, SECTION_TITLE } from "@/components/ui/ui.constants";
import { gameNameFor } from "@/lib/catalogue/gameKeys";
import { siblingsOf } from "@/lib/gomoku/families";
import { gamePath, historyPath, playPath, rulesPath, standingsPath, variantFor } from "@/lib/gomoku/slugs";
import { puzzleForAddress } from "@/lib/catalogue/settingAddress";
import { PuzzleStandingsPage } from "@/components/puzzles/PuzzleStandingsPage";
import { currentSpeaker } from "@/lib/i18n/currentLocale";
import { titleWithKanji } from "@/components/games/pageTitles";
import { pairedText } from "@/lib/gomoku/seatWords";
import { variantCopy } from "@/lib/gomoku/variantCopy";
import { fetchVariantLeaders, type VariantStanding } from "@/lib/rating/variantRatings";
import { LISTED_ALREADY, ipTotalsOf, scopeOfGame } from "@/lib/points/ipBoards";
import { RATING_POOLS } from "@/lib/rating/pools";
import { currentReader } from "@/lib/auth/currentReader";
import { findMembersByNames, type NamedMember } from "@/lib/auth/members";
import { playerKey } from "@/lib/rating/playerKey";
import { buddyMemberIds } from "@/lib/social/buddies";
import { listable } from "@/lib/social/listable";
import { ignoredMemberIds } from "@/lib/social/ignores";
import { closedToReader } from "@/lib/social/childReach";
import { GameTrail } from "@/components/games/GameTrail";
import { currentTestModeReader } from "@/lib/testMode/testMode";

export async function generateMetadata() {
  return { title: titleWithKanji(await currentSpeaker(), "gamepages.leaderboard", "番付") };
}

// The ladder is read from the database on every request, never at build time.
export const dynamic = "force-dynamic";

const LEADERS = 50;

/**
 * One game's own ladder, at /games/<slug>/standings: everyone with a standing
 * in it, best first.
 *
 * It used to be /champions/<slug>, a namespace of its own that only a word in
 * the colophon led to — a page answering half a reader's errand about a game,
 * sitting where nobody stood when they wanted it. It is a facet of the game
 * now, one segment under the game's own address, and the panel on the game's
 * front door leads here for the whole of it.
 */
async function GameChampionsPage({ params, searchParams }: PageProps<"/games/[slug]/standings">) {
  const { slug } = await params;
  // A puzzle's standings are its fastest solves, not a ladder: see `PuzzleStandingsPage`. A Gomoji's are one language's.
  const puzzle = puzzleForAddress(slug, await searchParams);
  if (puzzle !== null) return <PuzzleStandingsPage kind={puzzle} />;
  const variant = variantFor(slug);
  if (variant === null) notFound();
  const say = await currentSpeaker();
  const copy = variantCopy(variant, say.locale);
  const siblings = siblingsOf(variant);
  const testMode = await currentTestModeReader();
  const [standings, againstComputers] = await Promise.all([
    fetchVariantLeaders(variant, LEADERS, RATING_POOLS.people, testMode),
    fetchVariantLeaders(variant, LEADERS, RATING_POOLS.computer, testMode),
  ]);

  /*
   * What the reader may do about the people on these ladders.
   *
   * "Every opponent you are shown offers what you would want to do about them"
   * is on this repo's own checklist, and this page is where the offer now
   * lives. It used to sit on the game's front door; that panel became a
   * side-view of rank, player and rating, which has no room for a column of
   * actions — so the affordance moved here rather than being dropped, which
   * would have quietly retired a rule the whole site is held to.
   *
   * An ACCOUNT decides, which is neither the session nor the address alone: an
   * invite holder is in, and is asked nothing they have no address to answer
   * with — the challenge, buddy and ignore routes all refuse them — so for them
   * nothing is looked up at all. Who is who is then decided by member id.
   */
  const reader = await currentReader();
  const named = [...standings, ...againstComputers].map((one) => one.name);
  // What each of them has won at this game, for the IP column: one query over both ladders.
  const ipRead = ipTotalsOf(
    [...standings, ...againstComputers].flatMap((one) => (one.memberId === null ? [] : [one.memberId])),
    LISTED_ALREADY,
    scopeOfGame(variant),
  );
  const [members, buddies, ignored] =
    reader.memberId === null
      ? [new Map<string, NamedMember>(), new Set<string>(), new Set<string>()]
      : await Promise.all([
          findMembersByNames(named) as Promise<Map<string, NamedMember>>,
          buddyMemberIds(reader.memberId),
          ignoredMemberIds(reader.memberId),
        ]);
  const [closed, ip] = await Promise.all([
    closedToReader(reader.memberId, [...members.values()].flatMap((member) => (member.id ? [member.id] : []))),
    ipRead,
  ]);
  const actionsFor = (standing: VariantStanding) => {
    const member = members.get(playerKey(standing.name));
    const id = member?.id;
    return (
      <PlayerActions
        person={listable({ botTier: member?.botTier ?? null, unclaimableBecause: member?.unclaimableBecause ?? null })}
        memberId={id}
        isBuddy={id !== undefined && buddies.has(id)}
        ignoring={id !== undefined && ignored.has(id)}
        isComputer={Boolean(member?.botTier)}
        isYou={id !== undefined && id === reader.memberId}
        canAsk={reader.hasAccount}
        reachable={id === undefined || !closed.has(id)}
        compact
        testId="ladder-actions"
        name={standing.name}
      />
    );
  };

  return (
    <Page>
      <SiteHeader />
      <PageTitle
        title={copy.label}
        kanji={copy.kanji}
        crumb={<GameTrail game={{ label: gameNameFor(variant, say), href: gamePath(variant) }} steps={[{ label: say.say("gamepages.leaderboard") }]} />}
      >
        <p className="text-sm font-medium">{copy.tagline}</p>
        <p className="flex flex-wrap gap-x-3 text-xs">
          <Link href={rulesPath(variant)} className="text-muted underline-offset-2 hover:underline">{say.say("gamepages.linkRules")}</Link>
          <Link href={historyPath(variant)} className="text-muted underline-offset-2 hover:underline">{say.say("gamepages.linkHistory")}</Link>
          <Link href={gamePath(variant)} className="text-muted underline-offset-2 hover:underline">{say.say("gamepages.linkGame")}</Link>
        </p>
      </PageTitle>
      <section className={`${PANEL_CLASS} flex flex-col gap-4`} data-testid="game-champions">
        <p className="text-sm text-muted">
          {say.say("gamepages.eloNote", { game: gameNameFor(variant, say) })}
        </p>
        {/*
          THE TABLE IS DRAWN EITHER WAY. It used to be replaced by a sentence
          when nobody had a standing, which is the thing the owner objected to:
          "empty tables are fine! show the table. Show nothing has been played
          yet... and that's a change to have a link saying - be the first to
          play!" See Show The Data, Not The Way To It in AGENTS.md.
        */}
        <StandingsTable say={say} standings={standings} game={variant} ip={ip} actions={reader.hasAccount ? actionsFor : undefined} actionsLabel={say.say("gamepages.ask")} />
        {standings.length === 0 ? (
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm" data-testid="standings-empty">
            <span className="text-muted">
              {say.say("gamepages.noRatedGames", { game: gameNameFor(variant, say) })}
            </span>
            <Link href={playPath(variant)} className="font-semibold underline-offset-2 hover:underline" data-testid="standings-be-first">
              {say.say("gamepages.beFirst", { game: gameNameFor(variant, say) })}
            </Link>
          </p>
        ) : null}
        {/*
          The other ladder of this game, and it is a different question rather
          than a smaller version of the same one. A game against a computer is
          rated in a pool of its own, so that beating a program never moves
          where somebody stands among people — which means these figures are
          not comparable with the ones above and are never combined with them.

          The programs appear here beside the people who played them, because
          the pool is a property of the GAME rather than of the player: what
          makes a game belong here is that one of the seats was a program.

          Drawn whether or not anybody has played one, for the same reason the
          ladder above is: a reader cannot learn that this site keeps a SEPARATE
          ladder for the programs from a section that only appears once somebody
          has happened to play one.
        */}
        <section className="flex flex-col gap-3" data-testid="computer-standings">
            <h2 className={`flex items-baseline gap-2 ${SECTION_TITLE}`}>
              {say.say("gamepages.againstBots")}
              {say.pairsWithKanji ? <span className="font-mincho text-[0.8rem] font-normal tracking-normal"> コンピュータ</span> : null}
            </h2>
            <p className="text-xs text-muted">
              {/*
                Said plainly because the grades invite exactly the wrong
                reading. On this site's own measurements, Reversi's programs
                do NOT finish in the order their names suggest — the gentler
                two have been beating the stronger two. A page that presented
                the grade order as a result would be reporting a plan rather
                than what happened.
              */}
              {say.say("gamepages.botLadderNote")}
            </p>
          <StandingsTable
            say={say}
            standings={againstComputers}
            game={variant}
            ip={ip}
            pool="computer"
            testId="computer-standings-table"
            actions={reader.hasAccount ? actionsFor : undefined}
            actionsLabel={say.say("gamepages.ask")}
          />
          {againstComputers.length === 0 ? (
            <p className="flex flex-wrap items-baseline gap-x-2 text-sm" data-testid="computer-standings-empty">
              <span className="text-muted">
                {say.say("gamepages.noBotGames", { game: gameNameFor(variant, say) })}
              </span>
              <Link href={playPath(variant)} className="font-semibold underline-offset-2 hover:underline">
                {say.say("gamepages.playOne")}
              </Link>
            </p>
          ) : null}
        </section>
        {siblings !== null && siblings.games.length > 0 ? (
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-2 text-xs text-muted" data-testid="sibling-champions">
            <span>{say.say("gamepages.alsoIn", { family: pairedText(say, siblings.family.title, siblings.family.kanji) })}</span>
            {siblings.games.map((game) => (
              <Link key={game} href={standingsPath(game)} className="underline-offset-2 hover:underline">
                {gameNameFor(game, say)}
              </Link>
            ))}
          </p>
        ) : null}
      </section>
    </Page>
  );
}

export default withWords("games/[slug]/standings", GameChampionsPage);
