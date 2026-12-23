import "server-only";

import { tellFinishedGame } from "@/lib/feed/siteNewsWrite";
import { prisma } from "@/lib/prisma";
import { awardFinishedGameXp } from "@/lib/xp/xpGameServer";
import {
  MEMBER_STREAK_SCOPES,
  streakFrom,
  streakIn,
  streakWrite,
  type Streak,
  type StreakOutcome,
} from "./streak";
import { outcomeFor } from "./pools";
import type { Handicap, HeadStart } from "@/lib/gomoku/gomoku.types";

import { countsOnLadder } from "./countsOnLadder";

/**
 * The run over every finished game a member has played here.
 *
 * `recordResult` keeps the three RATED runs on `Player`, and is called only
 * when the row says rated. This keeps the fourth — the one the PLAYED column
 * beside it is counting — and is called wherever a game is DECIDED, whether or
 * not anything rated it. An all-games run maintained only on rated games would
 * be a rated run wearing a different name, which is the one way this can be
 * wrong while looking right.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * THE DEFINITION IS `fetchPlayedTallies`, AND NOT A SECOND VERSION OF IT
 * ─────────────────────────────────────────────────────────────────────────
 *
 * `history/playerRecord.ts` has the number this run will be printed next to.
 * If the two are about sets of games that differ by even one game, the row
 * contradicts itself in a way a reader can see — which is worse than the dash
 * this replaces. So the three rules that decide the set are stated once, here,
 * and `playedRun.test.ts` pins them against the same games that function
 * counts:
 *
 * - **A game counts when it is finished and its result is not `abandoned`.**
 *   Called off before the first stone is not a result; nothing is recorded.
 * - **BY MEMBER ID ONLY, never by name.** Production carries a decided game
 *   between "Meijin" and "Hidemasa Tamenoki" with both seats' ids null,
 *   recorded before those member rows existed. A name fallback pulls it into a
 *   total it was never bound to — 60 where the count says 59.
 * - **A game against yourself is one game, counted from the black seat.** Both
 *   seats carry the one id, and a naive pass over the seats counts it twice.
 *   The owner has played himself; that game is why his record reads 14 played.
 *
 * Nothing here tests `rated`, `isHotSeat` or `isRateable`. None of those is
 * part of what PLAYED counts, and adding one would narrow this set away from
 * the count it has to match. A hot-seat game whose creator was signed in is a
 * game that member played, and the column says so.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * WHAT IT COSTS
 * ─────────────────────────────────────────────────────────────────────────
 *
 * One read of at most two rows by primary key, and one transaction of at most
 * two small updates — per finished GAME, never per move, and nothing at all
 * for a game neither seat was bound to. No page reads a game to show this: the
 * members list already fetches every `Member` row it lists, so the run comes
 * back on rows that were being read anyway, which is the whole reason it is a
 * column. See `Player.peopleStreakKind`, which says it at length.
 *
 * The read is there because the run is extended by `streakWrite` — the one
 * implementation of "one more result" on the site — rather than by a second
 * copy of that rule written in SQL. It inherits `recordResult`'s race with it:
 * two games for one member finishing in the same instant can both read the
 * same run and one increment is lost. That is a property of every stored run
 * here, not a new one, and it is the honest trade for having the rule in one
 * place. The backfill puts such a row right.
 */

/**
 * One decided game, as much of it as this needs — and `winner` as loosely as
 * the column really is.
 *
 * `Game.winner` is a plain string, so a caller reading a stored row cannot hand
 * over anything narrower without asserting something about it. Taking it wide
 * and refusing what cannot be read is the honest shape; narrowing it here would
 * only move the guess to whoever calls.
 */
export type DecidedSeats = {
  blackMemberId: string | null;
  whiteMemberId: string | null;
  winner: string | null;
};

/**
 * Everything recording one takes — the seats, and the facts the ledger keys its
 * awards on.
 *
 * TWO TYPES RATHER THAN ONE, because two questions are being asked. `playedSides`
 * answers "whose run does this move, and which way", which needs the seats and
 * the result and nothing else — it is asked of rows read for other reasons, and
 * of a backfill's rows, and widening it would make every one of those callers
 * carry fields its answer does not depend on. `recordPlayed` answers "what does
 * this finished game do", which includes paying for it.
 */
export type DecidedGame = DecidedSeats & {
  /**
   * The game's own id.
   *
   * REQUIRED, though the streak columns do not need it, because the XP ledger
   * does: `gameFinished` and `gameWon` are keyed on it, which is what makes one
   * game pay once however many times an ending fires. Optional would mean a
   * caller that forgot it awarded with an empty subject — once ever, for the
   * first game a member ever finished, and never again. That is a silent wrong
   * answer rather than a missing one, so the compiler asks for it instead.
   */
  id: string;
  /**
   * What was played, for the tour's awards — a first game of a variant, and of
   * its family.
   *
   * A plain string because `Game.variant` is one, and checked in `xpGame.ts`
   * rather than asserted here. REQUIRED, like `id`, so the four endings each
   * hand it over: a default of freestyle would pay every member a first game of
   * gomoku for a game of Hex, which is a wrong answer rather than a missing one.
   */
  variant: string;
  /**
   * How many moves the finished game holds. See `longGame`.
   *
   * REQUIRED for the same reason, and it is the one field the callers cannot
   * spread off the row they read: `GAME_ROW` selects the move LIST and the
   * count is what the ending has just worked out. Asking for it explicitly is
   * what stops a caller passing the count from before its own last move.
   */
  moveCount: number;
  /**
   * Whether the row asked to be rated. Read with the three below for one
   * question only — does the LADDER count this game — because that is the one
   * kind of game an XP upset bonus may be paid on. See `countsOnLadder`.
   */
  rated: boolean;
  /**
   * Both seats held by one device: `isHotSeat` in `liveGame.ts`.
   *
   * REQUIRED, and the one of these four that NO ROW CARRIES. Every ending
   * spreads its row, which supplies `rated` and the names, so this is the field
   * a forgotten ending would leave out — and leaving it out does not compile,
   * rather than quietly paying an upset over a game the ladder never counted.
   */
  hotSeat: boolean;
  /**
   * The handicap it was played under, PARSED — `parseHandicap(row.handicap)`.
   *
   * REQUIRED for the reason `hotSeat` is: no row carries it in this shape, since
   * the column is JSON, so an ending that forgot it does not compile rather than
   * rating a game with a handicap on it. See `handicapRefusal`.
   */
  handicap: Handicap;
  /**
   * The head start it was played with, PARSED — `parseHeadStart(row.handicap)`.
   * Required for the same reason: a game with one moves no rating either.
   */
  headStart: HeadStart;
  /** The names the ladder is keyed by, for `gameRatingRefusal`. */
  blackName: string;
  whiteName: string;
};

/**
 * Whether the ladder counts this game — the rule every ending asks before
 * `recordResult`, kept in `countsOnLadder.ts` and read here for the upset bonus.
 * Re-exported for the tests that have always asked it of this module.
 */
export { countsOnLadder };

/**
 * The winner, or a refusal.
 *
 * Null is a DRAW and means something; anything that is not a colour means the
 * row cannot be read, and that is not the same thing. `outcomeFor` would call
 * an unreadable value a loss for BOTH seats — a perfectly plausible pair of
 * results out of a row nothing understands — so it is never reached with one.
 * Undefined rather than a default, for the reason AGENTS.md gives: a rule that
 * cannot measure must not fire.
 *
 * Both databases hold only `black`, `white` and null today, checked on
 * 2026-09-11. This is what keeps that a fact rather than an assumption.
 */
function winnerOf(winner: string | null): "black" | "white" | null | undefined {
  if (winner === null) return null;
  if (winner === "black" || winner === "white") return winner;
  return undefined;
}

/** One member's half of one decided game. */
export type PlayedSide = { memberId: string; outcome: StreakOutcome };

/** Which stored tally column one outcome adds to. */
const TALLY_COLUMN: Record<StreakOutcome, "won" | "lost" | "drawn"> = {
  win: "won",
  loss: "lost",
  draw: "drawn",
};

/**
 * WHAT ONE RESULT ADDS TO THE FOUR NUMBERS KEPT ON THE MEMBER'S ROW.
 *
 * `Member.played`, `.won`, `.lost` and `.drawn` are the same figures
 * `fetchPlayedTallies` counts out of the games table, kept beside the run they
 * are printed next to — because the members directory has to ORDER by them, and
 * an order has to be decided before a page is chosen. See the columns in
 * `schema.prisma` and the migration that filled them, both of which argue it at
 * length.
 *
 * AN INCREMENT AND NOT A WRITTEN VALUE, which is what makes it safe to put in
 * the same transaction as the streak: two games for one member finishing in the
 * same instant both add one, and neither needs to have read the other's answer.
 * The run beside it cannot say that — `streakWrite` extends a value it read —
 * and inherits `recordResult`'s race with it. So of the two facts this write
 * carries, the tally is the one that cannot drift.
 *
 * `played` IS WRITTEN RATHER THAN DERIVED, and it is the sum of the other three
 * by construction: every call here adds one to `played` and one to exactly one
 * of the others. It is a column so that "who has played most" is an indexed
 * ORDER BY on one column instead of `won + lost + drawn`, which no index can
 * answer. `playedTally.test.ts` checks the invariant rather than trusting it.
 *
 * ONE PLACE, FOR ALL FOUR ENDINGS. `recordPlayed` is called from a move, a
 * claimed timeout, a position with no legal turn and a resignation, and this
 * rides that call — so no ending has to remember the tally separately, and
 * `liveGameEndings.ts` and `liveGame.ts` are untouched by it.
 */
export function playedTallyWrite(
  outcome: StreakOutcome,
): Record<string, { increment: number }> {
  return { played: { increment: 1 }, [TALLY_COLUMN[outcome]]: { increment: 1 } };
}

/**
 * Whose run this game moves, and which way — the whole definition, as a pure
 * function so it can be checked against `fetchPlayedTallies` without a
 * database.
 *
 * An unbound seat contributes nothing: there is no row for a run to live on,
 * and the count beside it does not include the game either. A seat whose id
 * matches the other seat's is the same person twice, and is answered once from
 * black.
 */
export function playedSides(game: DecidedSeats): PlayedSide[] {
  const winner = winnerOf(game.winner);
  // A row whose result cannot be read moves nobody's run. See `winnerOf`.
  if (winner === undefined) return [];
  const sides: PlayedSide[] = [];
  if (game.blackMemberId !== null) {
    sides.push({ memberId: game.blackMemberId, outcome: outcomeFor(winner, "black") });
  }
  if (game.whiteMemberId !== null && game.whiteMemberId !== game.blackMemberId) {
    sides.push({ memberId: game.whiteMemberId, outcome: outcomeFor(winner, "white") });
  }
  return sides;
}

/** A finished game, as far as counting a member's played figures again needs it. */
export type RecountGame = DecidedSeats & { id: string; lastMoveAt: Date | null; playedAt: Date };

/** A member's four played figures and the run over them, counted from their games. */
export type PlayedRecount = { played: number; won: number; lost: number; drawn: number; streak: Streak | null };

/**
 * THE FOUR FIGURES AND THE RUN, COUNTED AFRESH FROM A MEMBER'S GAMES.
 *
 * `recordPlayed` carries them forward one finished game at a time, which is
 * right for a game that has just ended. A record the operator attaches brings
 * games that ended long ago, and there is no "one more result" to carry: they
 * land in the middle of the run. So the figures are counted again over every
 * decided game the member now holds, by the rule above — `playedSides`, member
 * id only, a game against yourself once from black — and the run is
 * `streakFrom` over them newest first, by when the last stone landed (the
 * order the finished queue pages by), the id settling a tie.
 *
 * Handed games already narrowed as `fetchPlayedTallies` narrows them: finished,
 * and not abandoned. A row whose winner cannot be read moves nothing here, as it
 * moves nothing in `playedSides`.
 */
export function playedFromGames(memberId: string, games: readonly RecountGame[]): PlayedRecount {
  const ended = (game: RecountGame) => (game.lastMoveAt ?? game.playedAt).getTime();
  const outcomes = [...games]
    .sort((a, b) => ended(b) - ended(a) || b.id.localeCompare(a.id))
    .flatMap((game) => playedSides(game).filter((side) => side.memberId === memberId).map((side) => side.outcome));
  const count = (outcome: StreakOutcome) => outcomes.filter((one) => one === outcome).length;
  return {
    played: outcomes.length,
    won: count("win"),
    lost: count("loss"),
    drawn: count("draw"),
    streak: streakFrom(outcomes),
  };
}

/** The member-row columns a recount writes: the four figures and the run, in one update. */
export function playedRecountWrite(recount: PlayedRecount) {
  return {
    played: recount.played,
    won: recount.won,
    lost: recount.lost,
    drawn: recount.drawn,
    playedStreakKind: recount.streak?.kind ?? null,
    playedStreakCount: recount.streak?.count ?? 0,
  };
}

/**
 * Carries each bound seat's run forward by one result.
 *
 * Call it once, where a game has just been decided, having established that it
 * IS decided: this takes the seats and the winner and asks no question about
 * the status, because the four places a game ends have each already answered
 * it. A game filed as `abandoned` must not reach here.
 */
export async function recordPlayed(game: DecidedGame): Promise<void> {
  const sides = playedSides(game);
  if (sides.length === 0) return;

  const rows = await prisma.member.findMany({
    where: { id: { in: sides.map((side) => side.memberId) } },
    /* `email`, `name` and `timeZone` ride this read for the XP ledger. The buddy list is
       keyed by address and this function is keyed by id, so `wonVsBuddy` would
       otherwise need a query to turn one into the other; and whether a game
       finished at the WEEKEND is a question about the member's own zone, not the
       server's. Both are columns on a row being read anyway. */
    select: {
      id: true,
      email: true,
      name: true,
      timeZone: true,
      /* When they last earned XP, read before this game pays: a first finished
         game of a new day judges the days before it for a full board. */
      xpLastAt: true,
      playedStreakKind: true,
      playedStreakCount: true,
      /* Read before this game is counted, so the site's news can say a win or
         a loss is somebody's first here without asking anything else. */
      won: true,
      lost: true,
    },
  });
  const byId = new Map(rows.map((row) => [row.id, row]));

  /* The run each seat's result made, kept as it is computed. `streakWrite` is
     the one implementation of "one more result" and this reads the answer back
     out of the very object being written — so the milestone a run reaches and
     the run itself cannot disagree, which two calls to `extendStreak` would
     eventually manage. */
  const runs = new Map<string, Streak | null>();

  const writes = sides.flatMap((side) => {
    const row = byId.get(side.memberId);
    // A seat bound to an id no member row answers to: there is nothing to
    // carry forward and nothing that would show it. Silence rather than an
    // upsert inventing a member.
    if (row === undefined) return [];
    const write = streakWrite(
      row as unknown as Record<string, unknown>,
      side.outcome,
      MEMBER_STREAK_SCOPES,
    );
    runs.set(side.memberId, streakIn(write, "played"));
    /*
     * The run and the tally in ONE update, inside the one transaction. They are
     * two facts about the same game — the count and the run over the games it
     * belongs to — and the directory prints them in adjacent cells, so a write
     * that could land one without the other is a row contradicting itself in a
     * way a reader can see. That was the argument for the fourth streak scope
     * in the first place; it applies to the numbers beside it.
     */
    return [
      prisma.member.update({
        where: { id: side.memberId },
        data: { ...write, ...playedTallyWrite(side.outcome) } as never,
      }),
    ];
  });
  if (writes.length === 0) return;
  await prisma.$transaction(writes);

  await awardGameXp(game, sides, { byId, runs });
  /* The Everyone feed's news about this game — a game's first, a first win or
     loss, a top grade beaten — last, and unable to fail the ending. */
  await tellFinishedGame(
    game,
    sides.flatMap((side) => {
      const row = byId.get(side.memberId);
      return row === undefined ? [] : [{ ...side, wonBefore: row.won, lostBefore: row.lost }];
    }),
  );
}

/**
 * What the finished game paid each bound seat.
 *
 * Here rather than in the four endings because this is already the one place a
 * decided game is seen exactly once per bound member id — which is precisely
 * what an XP award needs, and is the reason XP rides this rather than
 * `recordResult`. `recordResult` takes NAMES, bails on `!isRateable`, and is
 * called only `if (row.rated)`; XP is about playing, not about rating, so an
 * unrated hot-seat game pays it and a rating-ineligible name does not stop it.
 *
 * AFTER the streak transaction and outside it, on purpose. The run is the thing
 * this function exists to keep and the ledger is bookkeeping on top of it, so a
 * ledger failure must not roll the run back — and `awardXp` swallows its own
 * failures, so nothing here can throw at the ending that called it either.
 *
 * A loss pays too, for finishing: seeing a game through is the courtesy
 * correspondence play depends on, and a ladder that only pays winners is a
 * second rating. `XP_EVENT_SPECS.gameFinished.cap` is what stops somebody
 * hot-seating tic-tac-toe against themselves for an afternoon, and `gameWon`
 * rides that allowance so a game outside it is silent as a whole rather than
 * paying for being won but not for being finished.
 *
 * WHAT a game pays is `xpGame.ts`, pure and handed the facts; this passes the
 * row on and nothing more. The one thing it decides is which facts to pass: the
 * variant and the move count come off the row, and every other award the site
 * has for a finished game is derived from those and from the run this write is
 * already carrying forward.
 */
async function awardGameXp(
  game: DecidedGame,
  sides: readonly PlayedSide[],
  read: {
    byId: ReadonlyMap<string, { email: string | null; name: string | null; timeZone: string | null; xpLastAt?: Date | null }>;
    runs: ReadonlyMap<string, Streak | null>;
  },
): Promise<void> {
  await awardFinishedGameXp(
    {
      id: game.id,
      variant: game.variant,
      moveCount: game.moveCount,
      /* Decided here, where the row's own facts are, so the upset bonus counts
         exactly the games the ladder counts. */
      ladderCounts: countsOnLadder(game),
      blackMemberId: game.blackMemberId,
      whiteMemberId: game.whiteMemberId,
    },
    sides.map((side) => ({
      memberId: side.memberId,
      email: read.byId.get(side.memberId)?.email ?? null,
      name: read.byId.get(side.memberId)?.name ?? null,
      timeZone: read.byId.get(side.memberId)?.timeZone ?? null,
      xpLastAt: read.byId.get(side.memberId)?.xpLastAt,
      outcome: side.outcome,
      run: read.runs.get(side.memberId) ?? null,
    })),
  );
}
