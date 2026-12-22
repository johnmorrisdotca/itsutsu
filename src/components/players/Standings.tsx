import { Paired } from "@/components/i18n/Paired";
import type { Speaker } from "@/lib/i18n/i18n";
import { PlayerName } from "./PlayerName";
import { RecordTable } from "./RecordTable";
import { TABLE_CLASS, TABLE_HEAD_CLASS } from "./PlayerRecord";

import { TIER_DISPLAY } from "@/lib/rating/elo";
import type { RatingTier } from "@/lib/rating/elo";
import type { LadderStanding, VariantStanding } from "@/lib/rating/variantRatings";
import { withoutLevel, type NameTag } from "@/lib/xp/nameTag.types";
import { levelShown } from "@/lib/xp/levelShown";
import type { RuleVariant } from "@/lib/gomoku/gomoku.types";
import type { ReactNode } from "react";

import { XP_BLANK_BECAUSE } from "./players.constants";
import { TABLE_SCROLL } from "@/components/ui/ui.constants";

/** A player's name, leading to their page: the one name component, with its flag and badge. */
/** A name on a ladder, with its flag, badge and level (`tag`) as every list draws them. */
export function PlayerLink({ name, memberId, tag }: { name: string; memberId?: string | null; tag: NameTag | null | undefined }) {
  return <PlayerName name={name} memberId={memberId} fallback={name} tag={tag ?? undefined} />;
}

/** A rating tier in a word and its kanji, as the ladder writes it. */
export function TierMark({ tier }: { tier: RatingTier }) {
  return (
    <>
      <Paired en={TIER_DISPLAY[tier].label} kanji={TIER_DISPLAY[tier].kanji} kanjiClassName="text-muted" />
    </>
  );
}

/**
 * One game's ladder, best first, numbered from the top.
 *
 * Every column after the name is `RecordTable`'s, which is the same table the
 * members list, the site ladder, the computer players and a member's own
 * record use. This had its own copy of the heading typography, its own table
 * element and its own order — rating second — and the site had four such
 * orders between five pages.
 */
export function StandingsTable({
  say,
  standings,
  pool = "people",
  actions,
  actionsLabel = "",
  testId = "standings-table",
  empty = say.say("players.standingsEmpty"),
  game,
  ip,
}: {
  say: Speaker;
  standings: LadderStanding[];
  /**
   * The game this ladder is, and what each member on it has won at it: the IP
   * column after XP is this game's, and leads to the games that paid it. Read
   * by the page in one query over both ladders' members (`ipTotalsOf`).
   */
  game: RuleVariant;
  ip: ReadonlyMap<string, number>;
  /**
   * Which ladder these figures came from, so the counts lead to the games
   * behind THEM and not to a wider set.
   *
   * A rating's record is the rated games of one pool and nothing else. A link
   * that quietly dropped the pool would answer a different question from the
   * number it sits under — the same fault as a figure that reads the wrong
   * half of a row, one level down.
   */
  pool?: "people" | "computer";
  /**
   * What the reader may do about each of these people.
   *
   * A column rather than a second table, because "every opponent you are
   * shown offers what you would want to do about them" is about the list a
   * reader is actually looking at — and a ladder is a list of opponents
   * wearing a ranking. A game's own page shows this; /champions does not,
   * which is a decision that page can make for itself rather than a second
   * component to keep in step with this one.
   *
   * Absent by default, so a page that has no reader to act on the answer
   * pays for no column at all.
   */
  actions?: (standing: VariantStanding) => ReactNode;
  actionsLabel?: string;
  testId?: string;
  /** What no rows means here. The headings are drawn either way. */
  empty?: ReactNode;
}) {
  return (
    <RecordTable
      say={say}
      subject={say.say("players.colPlayer")}
      rows={standings.map((standing) => ({
        key: standing.key,
        // The level is the table's own, beside the name (`RecordTable`), so the tag goes without it.
        subject: <PlayerLink name={standing.name} memberId={standing.memberId} tag={withoutLevel(standing.tag ?? undefined)} />,
        record: standing,
        of: { player: standing.name, variant: standing.variant, pool, rated: "yes" },
        // The pool's own run, from the same row as the figures beside it —
        // a standing IS one pool, so there is only one honest answer here.
        streak: standing.streak,
        rating: { rating: standing.rating, pool },
        tier: standing.tier,
        /*
          The level beside the name and the total in its column, for the site
          ladder's reason one file over (`LadderMore.tsx` sets it out in full):
          `fetchVariantLeaders` reads the figure once for the whole ladder and
          it arrives already `xpShown`, so a program on the computer-pool ladder
          is a dash here before this table sees it. A name with no member behind
          it is the other dash, and says why on hover.
        */
        level: standing.xp === null ? null : levelShown({ xp: standing.xp }),
        xp: standing.xp,
        xpBlankBecause: standing.memberId === null ? XP_BLANK_BECAUSE.unclaimedName : undefined,
        ip: standing.memberId === null ? null : { ip: ip.get(standing.memberId) ?? 0, memberId: standing.memberId, game },
        actions: actions === undefined ? undefined : actions(standing),
      }))}
      columns={{ rank: true, tier: true, actions: actions === undefined ? undefined : actionsLabel }}
      testId={testId}
      empty={empty}
    />
  );
}

/**
 * The same ladder as a SIDE-VIEW: rank, player, rating, and nothing else.
 *
 * Not the full table squeezed into a narrow column — a reduced form of it,
 * which is how a leaderboard beside a page works everywhere and what the owner
 * asked for when the first attempt reached for a wider column instead:
 * "it should be a side-view so not the real view you see in a full page
 * obviously... less columns". The record columns, the tier and whatever else
 * belongs to the whole ladder live at /games/<game>/standings, where there is
 * room to read them.
 *
 * THE EMPTY TABLE IS THE POINT, not the case to look past. The owner: "empty tables
 * are fine! show the table. Show nothing has been played yet... and that's a
 * change to have a link saying - be the first to play!" So the headings are
 * drawn whether or not there is a row under them — a reader learns the shape
 * of what this site keeps before there is any data to fill it, and a game
 * nobody has touched becomes an invitation rather than an apology. See Show
 * The Data, Not The Way To It in AGENTS.md.
 *
 * `invitation` is a node rather than a string because what it says depends on
 * who is reading: somebody who can play is offered the board, and a stranger
 * has to be told that the door is a door before being sent to it.
 */
export function LadderSideView({
  say,
  standings,
  emptyNote,
  invitation,
  testId = "ladder-side-view",
}: {
  say: Speaker;
  standings: LadderStanding[];
  /** What no rows MEANS here, in a sentence, under the headings. */
  emptyNote: string;
  /** The way in, for a ladder with nothing on it yet. */
  invitation?: ReactNode;
  testId?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      {/*
        Not `RecordTable`: this is deliberately a REDUCED form, three columns
        wide, and the record columns live at /games/<game>/standings where
        there is room to read them. It shares the table and heading classes so
        the two look like one family, which is all it should share — a
        side-view that grew the shared columns would be the full table in a
        narrow space, which is what the owner asked it not to be.
      */}
      {/* Three columns and still a table: a long player name is enough to push a phone sideways. */}
      <div className={TABLE_SCROLL}>
        <table className={TABLE_CLASS} data-testid={testId}>
          <thead className={TABLE_HEAD_CLASS}>
            <tr>
              <th className="py-1 pr-2">#</th>
              <th className="py-1 pr-2">{say.say("players.colPlayer")}</th>
              <th className="py-1 text-right">{say.say("players.colRating")}</th>
            </tr>
          </thead>
          <tbody>
            {standings.length === 0 ? (
              <tr className="border-t border-rule">
                <td colSpan={3} className="py-2 text-sm text-muted" data-testid="ladder-side-view-empty">
                  {emptyNote}
                </td>
              </tr>
            ) : (
              standings.map((standing, index) => (
                <tr key={standing.key} className="border-t border-rule">
                  <td className="py-1.5 pr-2 font-mono text-muted tabular-nums">{index + 1}</td>
                  <td className="min-w-0 truncate py-1.5 pr-2">
                    <PlayerLink name={standing.name} memberId={standing.memberId} tag={standing.tag} />
                  </td>
                  <td className="py-1.5 text-right font-mono tabular-nums">{standing.rating}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {invitation}
    </div>
  );
}
