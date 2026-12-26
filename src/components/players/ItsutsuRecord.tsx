import { countValues } from "@/lib/i18n/formats";
import Link from "@/components/ui/Link";

import { PlayerName } from "@/components/players/PlayerName";
import { GameName } from "@/components/games/GameName";
import { GameThumb } from "@/components/games/GameThumb";
import { ResultMark } from "@/components/game/ResultMark";
import { markOfOutcome } from "@/components/game/resultMarks";
import { PlayerActions } from "./PlayerActions";
import { RecordTable } from "./RecordTable";
import type { RecordOpponents } from "./recordOpponents.types";
import { listable } from "@/lib/social/listable";
import { playerKey } from "@/lib/rating/playerKey";
import { PANEL_CLASS, SECTION_TITLE } from "@/components/ui/ui.constants";
import { matchPath } from "@/lib/gomoku/slugs";
import { currentTranslations } from "@/lib/i18n/currentLocale";

import type { PlayerRecord } from "@/lib/history/playerRecord";
import type { TimeGiftRecord } from "@/lib/history/timeGifts";

/**
 * What somebody has done here: the games by kind, the last few of them, and
 * what they have done with the clock.
 *
 * This is the Itsutsu tab of a player's page. A member who also has a record
 * from before this site gets a tab per site beside it, and the same figures
 * are worked out the same way in every one of them.
 */
export async function ItsutsuRecord({
  name,
  memberId,
  record,
  opponents,
  gifts,
  emptyNote,
}: {
  /**
   * Whose record this is, which the record itself does not carry.
   *
   * Threaded in rather than looked up because every number here is a link to
   * the games behind it, and "their games" needs a name to be their games.
   */
  name: string;
  /**
   * Their id, which is what every link here CARRIES — the name decides which
   * games are counted, the id is how the address asks for them. A page showing
   * "Sakura S." must not publish "Sakura Sample" in the href of every number on
   * it; see `gamesHref`.
   */
  memberId?: string | null;
  record: PlayerRecord;
  /**
   * Who the opponents in Recent Games are, and what the reader may do about
   * them.
   *
   * "Every opponent you are shown offers what you would want to do about
   * them" is a rule on this repo's own checklist, and this list was the place
   * that quietly did not keep it: it named ten people and offered a link to
   * go and read about each of them. The decision a reader makes here is
   * whether to play somebody, and it was made two pages away.
   *
   * Empty for a reader with no account — a stranger, or somebody who came in
   * by invite code — so a page nobody can act on costs no lookup at all.
   */
  opponents?: RecordOpponents;
  gifts: TimeGiftRecord;
  /**
   * What an empty record means here, when it means something other than "not
   * yet". A kept record's is never going to fill up, and telling somebody
   * that a rating appears after their first game would be telling them to
   * wait for a game that cannot happen.
   */
  emptyNote?: string;
}) {
  const say = await currentTranslations();
  if (record.games === 0) {
    return (
      <p className={`${PANEL_CLASS} text-sm text-muted`} data-testid="player-no-games">
        {emptyNote ?? say("players.emptyNote")}
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <section className={`${PANEL_CLASS} flex flex-col gap-3`}>
        <h3 className={SECTION_TITLE}>{say("players.byGame")}</h3>
        {/*
          THE SAME TABLE AS EVERY OTHER RECORD ON THE SITE, which is what
          changed here. This had its own headings — "Won · Lost · Drawn" as ONE
          right-aligned column of three linked numbers, where the ladder and
          the members list give W, L and D a column each — and its own heading
          typography, a near-miss of the shared one. A reader going from a
          player's page to the members list met the same five facts drawn two
          different ways.

          NO RATING COLUMN, and that is a decision rather than an omission.
          These rows count EVERY finished game — rated or friendly, against a
          person or a program, both pools together — and no single rating
          belongs to such a row: a rating is one pool's rated games. The site's
          per-game ratings are on the /me record tab and the game's own ladder,
          where the rows are the right shape to carry them. A column of dashes
          here would say nothing while looking like an answer.
        */}
        <RecordTable
          say={say}
          subject={say("players.colGame")}
          rows={record.byVariant.map((row) => ({
            key: row.variant,
            /*
              Its board beside its name, in the flex row RecordTable's own note
              asks anything beside a subject to join — a picture as a plain
              sibling would be a second line.
            */
            subject: (
              <span className="flex items-center gap-2">
                <GameThumb variant={row.variant} size="small" />
                <GameName variant={row.variant} />
              </span>
            ),
            record: row,
            /*
              Every finished game of this one game, which is what "decided"
              means: the abandoned ones are not results and are not counted, so
              the link must leave them out too. No `rated` and no `pool` —
              unlike a ladder's row, this number really is all of them.
            */
            of: { player: name, memberId, variant: row.variant },
            /*
              And the run over exactly those games, worked out in the same pass
              that counted them. It is NOT the streak stored on the rating row:
              that one counts rated games, and this column does not. Two
              different numbers, and showing the stored one here would be a run
              the counts beside it cannot account for.
            */
            streak: row.streak,
          }))}
          /*
            `xp: false` BECAUSE THE ROWS ARE GAMES, NOT PEOPLE. The XP column is
            on by default on every table of people; this is one person's record
            game by game, and their one total repeated beside every game would
            be a figure about the page's subject rather than about the row. It
            is in the header of this page, where the person is.
          */
          columns={{ rating: false, xp: false, ip: false }}
          testId="player-by-variant"
          empty={<>{say("players.noGamesHere")}</>}
        />
      </section>

      {record.recent.length > 0 ? (
        <section className={`${PANEL_CLASS} flex flex-col gap-3`}>
          <h3 className={SECTION_TITLE}>{say("players.recentGames")}</h3>
          <ul className="flex flex-col divide-y divide-rule text-sm">
            {record.recent.map((game) => (
              <li key={game.id} className="flex items-center justify-between gap-3 py-1.5" data-testid="player-recent-game">
                <span className="flex min-w-0 items-center gap-2">
                  <GameThumb variant={game.variant} size="small" />
                  <span>
                  {say.rich("players.versusLine", {
                    game: () => <GameName variant={game.variant} />,
                    other: () => game.opponent ? (
                      <PlayerName
                        name={game.opponent}
                        memberId={opponents?.members.get(playerKey(game.opponent))?.id}
                        fallback={say("players.anonymous")}
                        testId="player-opponent"
                        tag={opponents?.tags?.get(opponents.members.get(playerKey(game.opponent))?.id ?? "")}
                      />
                    ) : (
                      say("players.anonymous")
                    )
                  })}
                  </span>
                </span>
                <span className="flex flex-wrap items-center justify-end gap-3">
                  <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums" data-testid="player-recent-outcome">
                    <ResultMark kind={markOfOutcome(game.outcome === "drew" ? "draw" : game.outcome)} />
                    {say(game.outcome === "won" ? "players.outcomeWon" : game.outcome === "lost" ? "players.outcomeLost" : "players.outcomeDrawn")}
                  </span>
                  <Link href={matchPath(game.variant, game.id)} className="text-xs underline-offset-2 hover:underline">
                    {say("players.replay")}
                  </Link>
                  {/*
                    And what to do about the person, beside the game they were
                    in. `PlayerActions` decides who gets what — a kept record
                    and yourself get nothing, a program is offered a game and
                    not a friendship — so this only has to hand it the facts.
                  */}
                  <OpponentActions name={game.opponent} opponents={opponents} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {gifts.gaveIn > 0 || gifts.receivedIn > 0 ? (
        <p className="text-xs text-muted" data-testid="time-gifts">
          {say("players.giftsLine", {
            text: say.joined([
              gifts.gaveIn > 0 ? say("players.giftsGave", { ...countValues(say.locale, gifts.gaveIn) }) : say("players.giftsNone"),
              ...(gifts.receivedIn > 0
                ? [
                    say("players.giftsReceived", {
                      count: say.number(gifts.receivedIn),
                      won: say.number(gifts.wonAfterReceiving),
                      lost: say.number(gifts.lostAfterReceiving),
                    }),
                  ]
                : []),
            ]),
          })}
        </p>
      ) : null}
    </div>
  );
}

/** What the reader may do about one opponent, or nothing at all. */
function OpponentActions({
  name,
  opponents,
}: {
  name: string;
  opponents?: RecordOpponents;
}) {
  if (opponents === undefined || !opponents.canAsk || name.trim() === "") return null;
  const them = opponents.members.get(playerKey(name));
  // Somebody who never signed in — a name typed into a game at one screen —
  // is not an account to ask anything of, and an offer to play them would be
  // an offer nobody is on the other end of.
  if (them === undefined) return null;
  return (
    <PlayerActions
      compact
      testId="opponent-actions"
      name={name}
      person={listable({ botTier: them.botTier ?? null, unclaimableBecause: them.unclaimableBecause ?? null })}
      memberId={them.id}
      isBuddy={them.id !== undefined && opponents.buddies.has(them.id)}
      ignoring={them.id !== undefined && opponents.ignored.has(them.id)}
      isComputer={Boolean(them.botTier)}
      isYou={them.id !== undefined && them.id === opponents.me}
      canAsk={opponents.canAsk}
      reachable={them.id === undefined || !opponents.closed.has(them.id)}
    />
  );
}
