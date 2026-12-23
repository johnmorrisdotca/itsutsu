import "server-only";

import { Prisma } from "@prisma/client";

import { bestBefore, tellSolve } from "@/lib/feed/siteNewsWrite";
import { prisma } from "@/lib/prisma";
import { HIDES_TEST_MEMBERS, hiddenMemberIds, shownSolveWhere, type TestModeReader } from "@/lib/testMode/testMode";

import { pointsFor } from "../puzzlePoints";
import { PUZZLE_SPECS } from "../puzzles.constants";
import type { PuzzleClock, PuzzleKind, PuzzleLevel } from "../puzzles.types";
import { guessesTaken, type GuessesTaken } from "../gomoji/guessesTaken";
import type { WordCount } from "../gomoji/words.types";
import { solveHelpOf, type SolveHelp } from "../solveHelp";

/**
 * The solves the site keeps: one row per finished puzzle per member.
 *
 * Written by the two routes that check a grid (`/api/puzzles/solved` and a
 * race's finish) and read by a puzzle's page — the fastest solves at each
 * size and level, and a member's own. Every read is one indexed query; a
 * page reads nothing per row.
 */

export type KeptSolve = {
  memberId: string;
  kind: PuzzleKind;
  size: number;
  level: PuzzleLevel;
  givens: string;
  elapsedMs: number;
  raceId?: string | null;
  /** The Check allowance it was solved under, 3 or 1, or null for no limit. */
  checksAllowed: number | null;
  checksUsed: number;
  /** Time spent paused, already off `elapsedMs`. */
  pausedMs: number;
  /** How many times Hint was pressed; a race allows none. */
  hintsUsed: number;
  /** The answer handed in, which a word puzzle's points are read from (`pointsFor`), kept so the finished puzzle can be opened again. */
  answer?: string;
  /** False for a word puzzle whose guesses ran out: kept for what it found, never counted as a solve. */
  solved?: boolean;
  /** Every grid it was on the way (`stepLog.ts`), for the replay on its page; none for a word, whose answer is its steps. */
  steps?: string | null;
  /** How it was helped (`solveHelp.ts`), or null for none: a helped solve scores nothing and is no best time. */
  helped?: SolveHelp | null;
  /** The countdown it was played on; none where absent. A grid that ran out of it is kept unsolved. */
  clock?: PuzzleClock;
};

/** Keeps a checked solve, and says which row it became — null when it could not be kept. */
export async function keepSolve(solve: KeptSolve): Promise<string | null> {
  try {
    // Its leaderboard score, worked out once here so a board never sums on a view: see `pointsFor`.
    const { answer, solved = true, steps = null, helped = null, clock = "none", ...kept } = solve;
    /* A helped solve scores nothing: it is solved, not the same achievement as
       one made unaided. Nor does a grid that ran out of time: a word or a
       lattice scores what it found (`pointsFor`), and a grid's points are for
       the cells of a finished one. */
    const unsolvedGrid = !solved && PUZZLE_SPECS[solve.kind].helps !== false;
    const points = helped !== null || unsolvedGrid ? 0 : pointsFor(solve.kind, solve.size, solve.givens, solve.checksUsed, solve.hintsUsed, answer, solve.elapsedMs, solve.level);
    /* The fastest time before this one, for the Everyone feed's "a new best
       time" — read first, since afterwards this solve is in the answer. */
    const news = { memberId: solve.memberId, kind: solve.kind, size: solve.size, level: solve.level, elapsedMs: solve.elapsedMs, solved, clock };
    // A helped time is no best time, so the feed is not told of it.
    const best = helped !== null ? undefined : await bestBefore(news);
    const row = await prisma.puzzleSolve.create({
      data: { ...kept, raceId: solve.raceId ?? null, points, solved, answer: answer ?? null, steps, helped, clock },
      select: { id: true },
    });
    await tellSolve(news, best);
    return row.id;
  } catch (problem) {
    /* The solve has already been checked and paid; a row that could not be
       kept is logged, never a failure the solver is shown. */
    console.error("Could not keep a puzzle solve", solve.memberId, solve.kind, problem);
    return null;
  }
}

/** A fastest solve, with the Check allowance it was made under — so a one-check time is never shown as a free one. */
export type FastestSolve = {
  /** The solve itself, which its time on the board opens (`SolveTime`). */
  id: string;
  memberId: string;
  elapsedMs: number;
  finishedAt: Date;
  checksAllowed: number | null;
  hintsUsed: number | null;
  /** What this one solve scored (`pointsFor`), in its own column on the fastest table. */
  points: number;
  /** A word's guesses, 3 of 6, beside its time (`guessesTaken`); null for every other puzzle. */
  guesses: GuessesTaken | null;
};

/**
 * The fastest solves at each size, level and clock of a kind, as a map keyed
 * by `fastestKey`, and how many solves each has. Each clock is a table of its
 * own: a Rabbit's minute and an untimed solve are not one race. So is each
 * count of words a Gomoji hides: a Futago's two and a Yotsugo's four are not
 * a race against one word.
 */
export type FastestBoard = Map<string, { fastest: FastestSolve[]; solves: number }>;

/** The key of one table of the board. One word, which is every other puzzle's only way, keeps the key it always had. */
export function fastestKey(size: number, level: string, clock: string, words: WordCount = 1): string {
  return [size, level, clock, ...(words === 1 ? [] : [words])].join(":");
}

export const FASTEST_SHOWN = 3;

/**
 * How many words a word puzzle's givens hide, said by the "+" that joins them
 * (`futago.ts`): none for one word, one for a Futago's two, three for a
 * Yotsugo's four. A SQL expression, so a board can be cut by mode in the
 * database with no new column; `wordCountOfGivens` reads the same joins.
 */
const JOINS = Prisma.sql`(length("givens") - length(replace("givens", '+', '')))`;

/** The word count a number of joins means, or null for a number no puzzle was offered. */
function wordsOfJoins(joins: number): WordCount | null {
  return joins === 0 ? 1 : joins === 1 ? 2 : joins === 3 ? 4 : null;
}

type FastestRow = Omit<FastestSolve, "guesses"> & { givens: string; answer: string | null };

export async function fastestSolvesOf(kind: PuzzleKind, testMode: TestModeReader = HIDES_TEST_MEMBERS): Promise<FastestBoard> {
  const spec = PUZZLE_SPECS[kind];
  const hidden = await hiddenMemberIds(testMode);
  if (spec.wordGrid !== undefined) return fastestWordSolvesOf(kind, hidden);
  const board: FastestBoard = new Map();
  const shown = shownSolveWhere(hidden);
  const counts = await prisma.puzzleSolve.groupBy({
    by: ["size", "level", "clock"],
    where: { kind, solved: true, ...shown },
    _count: { _all: true },
  });
  for (const row of counts) board.set(fastestKey(row.size, row.level, row.clock), { fastest: [], solves: row._count._all });
  /* One query per (size, level, clock) that has any solves — at most the kind's
     sizes times its levels times four clocks, each on the clock's index. */
  await Promise.all(
    [...board.keys()].map(async (key) => {
      const [size, level, clock] = key.split(":");
      if (!spec.sizes.includes(Number(size))) return;
      const rows = await prisma.puzzleSolve.findMany({
        // Unhelped only: a helped solve is solved, and no time to beat.
        where: { kind, size: Number(size), level, clock, solved: true, helped: null, ...shown },
        /* Koushi ranks the fewest swaps first and then the time, which its stored points already say (`koushiPoints`). */
        orderBy: kind === "koushi" ? [{ points: "desc" }, { elapsedMs: "asc" }, { finishedAt: "asc" }] : [{ elapsedMs: "asc" }, { finishedAt: "asc" }],
        take: FASTEST_SHOWN,
        select: { id: true, memberId: true, elapsedMs: true, finishedAt: true, checksAllowed: true, hintsUsed: true, points: true, givens: true, answer: true },
      });
      board.get(key)!.fastest = rows.map(({ givens, answer, ...row }) => ({ ...row, guesses: guessesTaken(kind, Number(size), level, givens, answer) }));
    }),
  );
  return board;
}

/**
 * A WORD PUZZLE'S BOARD, A TABLE FOR EACH COUNT OF WORDS. A Yotsugo (four
 * words, nine guesses at hard) was ranked against one-word times. The count is
 * in the givens (the "+" that joins the words), so two reads cut the board by
 * it with no column: one for how many solves each table has, and one window
 * query for the three fastest of each, however many tables there are.
 */
async function fastestWordSolvesOf(kind: PuzzleKind, hidden: readonly string[]): Promise<FastestBoard> {
  const board: FastestBoard = new Map();
  const spec = PUZZLE_SPECS[kind];
  const notHidden = hidden.length === 0 ? Prisma.empty : Prisma.sql` AND "memberId" NOT IN (${Prisma.join([...hidden])})`;
  const counts = await prisma.$queryRaw<{ size: number; level: string; clock: string; joins: number; solves: number }[]>`
    SELECT "size", "level", "clock", ${JOINS} AS "joins", COUNT(*)::int AS "solves"
    FROM "PuzzleSolve"
    WHERE "kind" = ${kind} AND "solved" = true${notHidden}
    GROUP BY "size", "level", "clock", ${JOINS}
  `;
  for (const row of counts) {
    const words = wordsOfJoins(Number(row.joins));
    if (words !== null) board.set(fastestKey(row.size, row.level, row.clock, words), { fastest: [], solves: Number(row.solves) });
  }
  const rows = await prisma.$queryRaw<(FastestRow & { size: number; level: string; clock: string; joins: number})[]>`
    SELECT "id", "memberId", "elapsedMs", "finishedAt", "checksAllowed", "hintsUsed", "points", "givens", "answer", "size", "level", "clock", "joins" FROM (
      SELECT "id", "memberId", "elapsedMs", "finishedAt", "checksAllowed", "hintsUsed", "points", "givens", "answer", "size", "level", "clock", ${JOINS} AS "joins",
        ROW_NUMBER() OVER (PARTITION BY "size", "level", "clock", ${JOINS} ORDER BY "elapsedMs" ASC, "finishedAt" ASC) AS "place"
      FROM "PuzzleSolve"
      WHERE "kind" = ${kind} AND "solved" = true AND "helped" IS NULL${notHidden}
    ) AS "ranked"
    WHERE "place" <= ${FASTEST_SHOWN}
    ORDER BY "elapsedMs" ASC, "finishedAt" ASC
  `;
  // Unhelped only, above: a helped solve is solved, and no time to beat.
  for (const { givens, answer, size, level, clock, joins, ...row } of rows) {
    const words = wordsOfJoins(Number(joins));
    const table = words === null || !spec.sizes.includes(Number(size)) ? undefined : board.get(fastestKey(Number(size), level, clock, words));
    if (table !== undefined) table.fastest.push({ ...row, guesses: guessesTaken(kind, Number(size), level, givens, answer) });
  }
  return board;
}

export type OwnSolve = { id: string; size: number; level: string; elapsedMs: number; finishedAt: Date; raceId: string | null };

export const OWN_SOLVES_SHOWN = 50;

export async function ownSolvesOf(memberId: string, kind: PuzzleKind): Promise<OwnSolve[]> {
  return prisma.puzzleSolve.findMany({
    where: { memberId, kind, solved: true },
    orderBy: { finishedAt: "desc" },
    take: OWN_SOLVES_SHOWN,
    select: { id: true, size: true, level: true, elapsedMs: true, finishedAt: true, raceId: true },
  });
}

/** The names behind member ids, for a board of solves: one query for the page, never one per row. */
export async function memberNamesOf(ids: readonly string[]): Promise<Map<string, string>> {
  const wanted = [...new Set(ids)];
  if (wanted.length === 0) return new Map();
  const rows = await prisma.member.findMany({ where: { id: { in: wanted } }, select: { id: true, name: true } });
  return new Map(rows.map((row) => [row.id, row.name ?? ""]));
}

/** How many solves a member has of a kind, for the count that leads to the list. */
export async function ownSolveCount(memberId: string, kind: PuzzleKind): Promise<number> {
  return prisma.puzzleSolve.count({ where: { memberId, kind, solved: true } });
}

/** A Gomoji word a member has played to its end, found or not, with the guesses where they were kept. */
export type OwnWord = {
  id: string;
  size: number;
  level: string;
  givens: string;
  answer: string | null;
  solved: boolean;
  points: number;
  elapsedMs: number;
  finishedAt: Date;
};

export const OWN_WORDS_SHOWN = 50;

/**
 * A member's Gomoji words, newest first, the found and the not found alike —
 * the history the owner asked for: "the history of guesses/words that the user has
 * ever played? with score?" One indexed query, and how many there are in all.
 */
export async function ownWordsOf(
  memberId: string,
  kind: "gomoji" | "gomojiKana" | "gomojiMot" | "gomojiWort" | "gomojiPop" = "gomoji",
): Promise<{ words: OwnWord[]; total: number }> {
  const [words, total] = await Promise.all([
    prisma.puzzleSolve.findMany({
      where: { memberId, kind },
      orderBy: [{ finishedAt: "desc" }, { id: "desc" }],
      take: OWN_WORDS_SHOWN,
      select: { id: true, size: true, level: true, givens: true, answer: true, solved: true, points: true, elapsedMs: true, finishedAt: true },
    }),
    prisma.puzzleSolve.count({ where: { memberId, kind } }),
  ]);
  return { words, total };
}

/** One finished puzzle, found or not, for the page that opens it again. */
export type FinishedSolve = {
  id: string;
  kind: string;
  size: number;
  level: string;
  givens: string;
  answer: string | null;
  /** The grids on the way, for the replay (`stepLog.ts`); null for a word and for a solve kept before steps were. */
  steps: string | null;
  solved: boolean;
  points: number;
  elapsedMs: number;
  checksAllowed: number | null;
  checksUsed: number | null;
  hintsUsed: number | null;
  raceId: string | null;
  finishedAt: Date;
  /** How it was helped, or null for none (`solveHelp.ts`). */
  helped: SolveHelp | null;
  /** The countdown it was played on, "none" for none. */
  clock: string;
};

/**
 * One of a member's own finished puzzles of a kind, or null — for somebody
 * else's solve as for none at all, so an address cannot tell a stranger that
 * a solve exists. One read on the primary key.
 */
export async function ownSolveOf(memberId: string, kind: PuzzleKind, id: string): Promise<FinishedSolve | null> {
  const row = await prisma.puzzleSolve.findUnique({
    where: { id },
    select: {
      id: true, memberId: true, kind: true, size: true, level: true, givens: true, answer: true, steps: true, solved: true, points: true,
      elapsedMs: true, checksAllowed: true, checksUsed: true, hintsUsed: true, raceId: true, finishedAt: true, helped: true, clock: true,
    },
  });
  if (row === null || row.memberId !== memberId || row.kind !== kind) return null;
  return {
    id: row.id, kind: row.kind, size: row.size, level: row.level, givens: row.givens, answer: row.answer, steps: row.steps, solved: row.solved, points: row.points,
    elapsedMs: row.elapsedMs, checksAllowed: row.checksAllowed, checksUsed: row.checksUsed, hintsUsed: row.hintsUsed, raceId: row.raceId, finishedAt: row.finishedAt,
    helped: solveHelpOf(row.helped), clock: row.clock,
  };
}
