import "server-only";

import { Prisma } from "@prisma/client";

import { forfeitOnRecord, resign, winOnTime } from "@/lib/gomoku/engine";
import { passesOwed } from "@/lib/gomoku/rules/forcedPass";
import { GAME_STATUS, STONES } from "@/lib/gomoku/gomoku.constants";
import { fetchTimeOff, timeOffGraceMs } from "@/lib/social/vacation";
import { prisma } from "@/lib/prisma";
import { recordResult } from "@/lib/rating/recordResult";
import { recordPlayed } from "@/lib/rating/playedRun";
import { countsOnLadder } from "@/lib/rating/countsOnLadder";
import { ladderFacts } from "./liveGameRow";
import { poolFor } from "@/lib/rating/pools";
import { hasBotSeat, seatMemberId } from "@/lib/bots/bots";
import { noticeGameOver, noticeYourTurn } from "@/lib/notify/gameNotices";
import { XP_EVENTS } from "@/lib/xp/xp.constants";
import { awardCourtesy } from "@/lib/xp/xpSocial";
import { courtesyMs, deadlineFor, nextDeadline } from "./deadline";
import { fetchGameDetail } from "./gameHistory";
import { FORFEITS_TO_LOSE } from "./moveTime.constants";
import { GAME_ROW, isHotSeat, replay, stoneForToken } from "./liveGame";
import { isOffered } from "./offers";
import { settledTurn } from "./settledTurn";
import type { TimeoutOutcome } from "./liveGame.types";
import { payGameIp } from "@/lib/points/payGameIp";

/**
 * How a shared game ends other than on the board, and the clock's courtesies:
 * a claimed timeout, a resignation, and time given to the other side. Split
 * from liveGame.ts, which keeps creation and the moves themselves.
 */

/**
 * Gives the other side more time on the current move. Only the side that is
 * waiting may give it — it is theirs to give, since it is their win the clock
 * would hand them — and it is kept as a gift on the record, so the courtesy
 * and the need can both be read later.
 */
export async function giveTime(id: string, token: string, now = new Date()): Promise<TimeoutOutcome> {
  const row = await prisma.game.findUnique({ where: { id }, select: GAME_ROW });
  if (row === null) return { ok: false, reason: "not-found" };
  if (row.status !== "active") return { ok: false, reason: "finished" };
  // An offer is answered, not played: nothing ends a game nobody agreed to.
  if (isOffered(row)) return { ok: false, reason: "offered" };
  const giver = stoneForToken(row, token);
  if (giver === null) return { ok: false, reason: "wrong-token" };
  if (row.moveTimeMs === null) return { ok: false, reason: "no-clock" };
  const state = replay(row);
  if (state.status !== GAME_STATUS.playing) return { ok: false, reason: "finished" };
  if (state.toPlay === giver) return { ok: false, reason: "your-own-turn" };

  const deadline = deadlineFor({ ...row, toPlay: state.toPlay });
  /*
   * No clock running is the same answer as no clock at all. The only way to
   * reach here without a deadline is a seat still posted for anyone to take,
   * and defaulting to `now` would write a real deadline against the empty
   * chair — starting, by way of a courtesy, the very clock a posted seat is
   * not supposed to be running.
   */
  if (deadline === null) return { ok: false, reason: "no-clock" };

  const gift = courtesyMs(row.clockMode, row.moveTimeMs);
  const receiver = state.toPlay;
  /*
   * Who is giving it, for the ledger. The seat's own member id, off the row
   * already read — a gift from a browser holding only a token is nobody's to
   * credit, and `awardXp` answers a null id with nothing.
   */
  const giverId = seatMemberId(row, giver);
  await prisma.$transaction([
    prisma.timeGift.create({ data: { gameId: id, giver, givenMs: gift } }),
    prisma.game.update({
      where: { id },
      data: {
        extraMs: row.extraMs + gift,
        deadlineAt: new Date(Math.max(deadline.getTime(), now.getTime()) + gift),
        ...(row.clockMode === "game"
          ? receiver === STONES.black
            ? { blackTimeMs: (row.blackTimeMs ?? row.moveTimeMs) + gift }
            : { whiteTimeMs: (row.whiteTimeMs ?? row.moveTimeMs) + gift }
          : {}),
      },
    }),
  ]);
  /*
   * Sportsmanship, and almost impossible to farm: the gift is a real row on the
   * record, it can only be given while waiting, and it is capped at three a day.
   */
  await awardCourtesy({ memberId: giverId, gameId: id, type: XP_EVENTS.timeGiven });
  const game = await fetchGameDetail(id);
  if (game === null) return { ok: false, reason: "not-found" };
  return { ok: true, game };
}

/**
 * Claims a missed deadline. Only the player waiting may claim, and only once
 * the other side's time is up. Under the graceful penalty the absent colour
 * forfeits the turn — a pass on the record where the rules offer one, a
 * forfeit where they do not — and three in a row lose the
 * game; under the strict one the game is lost at once. Not claiming is the
 * "pass it back": the game simply waits.
 */
export async function claimTimeout(id: string, token: string, now = new Date()): Promise<TimeoutOutcome> {
  const row = await prisma.game.findUnique({ where: { id }, select: GAME_ROW });
  if (row === null) return { ok: false, reason: "not-found" };
  if (row.status !== "active") return { ok: false, reason: "finished" };
  // An offer is answered, not played: nothing ends a game nobody agreed to.
  if (isOffered(row)) return { ok: false, reason: "offered" };
  const claimant = stoneForToken(row, token);
  if (claimant === null) return { ok: false, reason: "wrong-token" };

  /*
   * The position first, because the deadline now depends on whose turn it is:
   * a computer's seat runs no clock while it is the computer's move.
   */
  const state = replay(row);
  if (state.status !== GAME_STATUS.playing) return { ok: false, reason: "finished" };
  const absent = state.toPlay;

  const deadline = deadlineFor({ ...row, toPlay: absent });
  // No clock, nobody yet to be late, or a computer to move: none of them is a slow player.
  if (deadline === null) return { ok: false, reason: "no-clock" };

  if (absent === claimant) return { ok: false, reason: "your-own-turn" };
  if (now.getTime() < deadline.getTime()) return { ok: false, reason: "not-due" };
  // Away days delay the deadline, unless this game was set up to ignore them.
  if (row.timeoutPenalty !== "game-strict") {
    const off = await fetchTimeOff(absent === STONES.black ? row.blackMemberId : row.whiteMemberId);
    const grace = timeOffGraceMs(off, row.lastMoveAt ?? deadline, deadline);
    if (now.getTime() < deadline.getTime() + grace) return { ok: false, reason: "not-due" };
  }

  const forfeits = (absent === STONES.black ? row.blackForfeits : row.whiteForfeits) + 1;
  // Out of time for the whole game is out of time: the budget cannot forfeit a turn and go on.
  const strict = row.timeoutPenalty !== "turn" || row.clockMode === "game" || forfeits >= FORFEITS_TO_LOSE;
  // A lost turn can leave the claimant with nothing to play too: the passes it owes are written with it.
  const next = strict ? winOnTime(state, absent) : passesOwed(forfeitOnRecord(state));
  if (next === state) return { ok: false, reason: "finished" };
  const finished = next.status !== GAME_STATUS.playing;

  const writes: Prisma.PrismaPromise<unknown>[] = [];
  if (!strict) {
    /*
     * The kind the engine settled, never one decided here. A pass where the
     * rules offer one, a forfeit where they do not — and this used to write a
     * pass either way, which in any game with no pass to offer is a move the
     * replay refuses: the record stopped a turn short of the game, and the
     * other side's next move collided with the row the claim had written.
     *
     * The missed turn first, then any pass it left owed, each its own row.
     */
    next.moves.slice(state.moves.length).forEach((missed, at) => {
      writes.push(
        prisma.move.create({
          data: { gameId: id, number: state.moves.length + at + 1, row: -1, col: -1, stone: missed.stone, kind: missed.kind },
        }),
      );
    });
  }
  writes.push(
    prisma.game.update({
      where: { id },
      data: {
        moveCount: next.moves.length,
        status: finished ? "finished" : "active",
        result: next.winner ?? (finished ? "draw" : "abandoned"),
        winner: next.winner,
        // A forfeited turn passes the move to the other side without anybody
        // having played one, so the stored turn has to move with it.
        ...settledTurn(next),
        lastMoveAt: now,
        deadlineAt: finished ? null : nextDeadline(row, next.toPlay, now),
        extraMs: 0,
        ...(absent === STONES.black ? { blackForfeits: forfeits } : { whiteForfeits: forfeits }),
      },
    }),
  );
  await prisma.$transaction(writes);

  if (finished) {
    // Outside the hot-seat test on purpose: a run over every game played is
    // not a rating, and PLAYED counts a game at one screen. See `playedRun.ts`.
    // The count includes the forfeited turn this claim may just have written.
    const facts = ladderFacts(row);
    await recordPlayed({ ...row, ...facts, winner: next.winner, moveCount: next.moves.length });
    // Rated only where the ladder's own rule says: never a game at one screen, a friendly or a handicap.
    const before = countsOnLadder({ ...row, ...facts })
      ? await recordResult(row.blackName, row.whiteName, next.winner, row.variant, poolFor(hasBotSeat(row)), id)
      : null;
    // The IP it won, at the ratings it was played at (`payGameIp`): once, on its own row.
    await payGameIp(id, before);
    // To the people seated only: never a program, a typed name or a board at one screen. See `gameNotices.ts`.
    await noticeGameOver({ ...row, hotSeat: isHotSeat(row) }, id, next.winner);
  } else {
    await noticeYourTurn({ ...row, hotSeat: isHotSeat(row) }, id, next.toPlay);
  }

  const game = await fetchGameDetail(id);
  if (game === null) return { ok: false, reason: "not-found" };
  return { ok: true, game };
}

/**
 * Resigns a game. Any seat holder may, at any time while it runs — a game
 * one side has stopped answering is finished by the side that is still
 * here, and a game that is lost is finished by the side that knows it. The
 * other colour wins, and the record says why.
 */
/**
 * Files a game the engine has already decided but nothing wrote down.
 *
 * A game normally ends on a move, and the move that ends it files it. There is
 * one way to reach a finished position without one: a side with no legal turn
 * to take. In Reversi a full board is exactly that — the last stone leaves the
 * position decided, and the player to move has nothing to play.
 *
 * Until this, nobody recorded that. The turn loop noticed the game was over,
 * said thank you for it, and returned — leaving a row that said `active` for
 * ever over a position the engine reads as won. One was found on production
 * that way: sixty moves of Reversi, white the winner, and a game that would
 * have sat in somebody's list until the site was switched off.
 *
 * The write is deliberately the same shape as the move path's and the
 * timeout path's, because it is the same fact being recorded. That there are
 * now three of them is worth fixing, and is not worth fixing in the same
 * change as the bug.
 */
export async function settleEnded(id: string, now = new Date()): Promise<boolean> {
  const row = await prisma.game.findUnique({ where: { id }, select: GAME_ROW });
  /*
   * A POSTED SEAT AND AN OFFER ARE THE SAME KIND OF NOT-YET, and this is the
   * one function that already said so about the first. A fork copies moves
   * across, so an offered board can hold a position the engine reads as
   * decided — and filing that as a finished game would write a result, a
   * rating and a place in the record for a game the other person never
   * agreed to play.
   */
  if (row === null || row.status !== "active" || row.openSeat !== null) return false;
  if (isOffered(row)) return false;

  const state = replay(row);
  if (state.status === GAME_STATUS.playing) return false;

  await prisma.game.update({
    where: { id },
    data: {
      moveCount: state.moves.length,
      status: "finished",
      result: state.winner ?? "draw",
      winner: state.winner,
      // The one place the engine's verdict and the row's status had drifted
      // apart is the place this function exists for, so it writes both.
      ...settledTurn(state),
      lastMoveAt: now,
      deadlineAt: null,
      extraMs: 0,
    },
  });

  // Counted exactly as any other finish is. The run over every game played
  // asks nothing about rating or seats, because PLAYED does not.
  const facts = ladderFacts(row);
  await recordPlayed({ ...row, ...facts, winner: state.winner, moveCount: state.moves.length });
  // Rated exactly as any other finish is, and by the same rules: never a game
  // at one screen, never a friendly, never a handicap, and always into the pool
  // the seats decide.
  const before = countsOnLadder({ ...row, ...facts })
    ? await recordResult(row.blackName, row.whiteName, state.winner, row.variant, poolFor(hasBotSeat(row)), id)
    : null;
  // The IP it won, at the ratings it was played at (`payGameIp`): once, on its own row.
  await payGameIp(id, before);
  return true;
}

/**
 * Calls off a game nothing has happened in.
 *
 * Resigning is the wrong word for a board with no stones on it. The owner put it
 * plainly: a game with no moves offered "Resign" as its only action, and
 * resigning implies giving something up that was under way. Nothing was.
 *
 * SO IT COSTS NOBODY ANYTHING. No winner, no loser, and no rating write of
 * any kind — not a resignation quietly corrected afterwards, but a path that
 * never calls `recordResult` at all. The game is filed as ended without a
 * result, which is the one thing the stored result can honestly say about it.
 *
 * Allowed even where resigning is not. A host who says nobody may walk away
 * means a game in progress; there is nothing to walk away from before the
 * first stone, and leaving somebody stuck with an empty board for ever would
 * be a rule protecting nothing.
 */
export async function cancelGame(id: string, token: string, now = new Date()): Promise<TimeoutOutcome> {
  const row = await prisma.game.findUnique({ where: { id }, select: GAME_ROW });
  if (row === null) return { ok: false, reason: "not-found" };
  if (row.status !== "active") return { ok: false, reason: "finished" };
  /*
   * CALLING OFF IS NOT WITHDRAWING, and an offer has its own word for it.
   * This path files the game as ended and says nothing about who was asked —
   * so an offer called off this way would leave `offeredToMemberId` set on a
   * finished row with neither `declinedAt` nor `withdrawnAt`, which is a
   * refused offer that no listing knows to leave out. `withdrawOffer` writes
   * the column that says what happened; this refuses and lets it.
   */
  if (isOffered(row)) return { ok: false, reason: "offered" };
  if (stoneForToken(row, token) === null) return { ok: false, reason: "wrong-token" };
  /*
   * The one thing that makes this different from a resignation, checked
   * against the record rather than a count somebody passed in: a single stone
   * and it is a game, and a game is resigned rather than called off.
   */
  if (row.moves.length > 0) return { ok: false, reason: "not-allowed" };

  /*
   * And deliberately nothing about the settled turn. The engine never ended
   * this game — an empty board is a position it would go on playing — so
   * there is no verdict of its to write down, and inventing one would be the
   * same lie the pair exists to avoid. `status` is what says this game is
   * over, and `status` is what a reader asks first.
   */
  await prisma.game.update({
    where: { id },
    data: {
      status: "finished",
      result: "abandoned",
      winner: null,
      lastMoveAt: now,
      deadlineAt: null,
      extraMs: 0,
    },
  });
  // Deliberately no recordResult. Nothing was played, so nothing is owed.
  await noticeGameOver({ ...row, hotSeat: isHotSeat(row) }, id, null);

  const game = await fetchGameDetail(id);
  if (game === null) return { ok: false, reason: "not-found" };
  return { ok: true, game };
}

export async function resignGame(id: string, token: string, now = new Date()): Promise<TimeoutOutcome> {
  const row = await prisma.game.findUnique({ where: { id }, select: GAME_ROW });
  if (row === null) return { ok: false, reason: "not-found" };
  if (row.status !== "active") return { ok: false, reason: "finished" };
  /*
   * AND THIS IS THE DANGEROUS ONE. The offerer holds a real token for their own
   * seat, so without this line they could resign an offer — writing a rated
   * LOSS for themselves and a WIN, on a permanent public record, for somebody
   * who had not agreed to play. `recordResult` is three lines below.
   */
  if (isOffered(row)) return { ok: false, reason: "offered" };
  const loser = stoneForToken(row, token);
  if (loser === null) return { ok: false, reason: "wrong-token" };
  // The host may have set the game up so that nobody walks away from it.
  if (!row.allowResign) return { ok: false, reason: "not-allowed" };

  const state = replay(row);
  const next = resign(state, loser);
  if (next === state || next.winner === null) return { ok: false, reason: "finished" };

  await prisma.game.update({
    where: { id },
    data: {
      status: "finished",
      result: next.winner,
      winner: next.winner,
      // Resigned is ended, and nobody is to move in an ended game.
      ...settledTurn(next),
      lastMoveAt: now,
    },
  });
  // A resigned game is a decided game, whoever it was against and whether or
  // not anything rated it. Resigning adds no move, so the count is the record's.
  const facts = ladderFacts(row);
  await recordPlayed({ ...row, ...facts, winner: next.winner, moveCount: next.moves.length });
  // Rated only where the ladder's own rule says: never a game at one screen, a friendly or a handicap.
  const before = countsOnLadder({ ...row, ...facts })
    ? await recordResult(row.blackName, row.whiteName, next.winner, row.variant, poolFor(hasBotSeat(row)), id)
    : null;
  // The IP it won, at the ratings it was played at (`payGameIp`): once, on its own row.
  await payGameIp(id, before);
  await noticeGameOver({ ...row, hotSeat: isHotSeat(row) }, id, next.winner);

  const game = await fetchGameDetail(id);
  if (game === null) return { ok: false, reason: "not-found" };
  return { ok: true, game };
}
