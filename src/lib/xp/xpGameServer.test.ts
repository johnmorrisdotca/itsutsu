import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BOT_MEMBERS } from "@/lib/bots/bots.constants";
import { GAME_FAMILIES, boardGamesOf } from "@/lib/gomoku/families";
import { PUZZLE_KIND_LIST } from "@/lib/puzzles/puzzles.constants";
import { NO_HANDICAP, NO_HEAD_START, RULE_VARIANTS, RULE_VARIANT_LIST } from "@/lib/gomoku/gomoku.constants";
import { BOT_SPECIALIST_LIST, BOT_TIER_LIST } from "@/lib/gomoku/opponent.constants";

import { POOL_COLUMNS } from "@/lib/rating/pools";

import { XP_EVENT_SPECS } from "./xp.constants";

/**
 * The awards a finished game actually writes, driven through the writer.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * THE REAL `awardXp`, OVER A FAKE THAT KEEPS THE ONE PROMISE THE SCHEMA MAKES
 * ─────────────────────────────────────────────────────────────────────────
 *
 * `playedRun.test.ts` mocks the awarder and asserts what was ASKED for, which is
 * the right question there. This file asks the other one: what a game PAYS, once,
 * when the same ending fires twice. So it fakes only the database, and honours
 * the unique index on `(memberId, type, subject)` exactly as Postgres does with
 * `skipDuplicates` — because that index is the whole design, and a fake without
 * it would make every "not twice" case below pass for the wrong reason.
 *
 * It drives `recordPlayed`, not `awardFinishedGameXp`, on purpose. The writer is
 * where the seat, the outcome and the self-game rule are resolved, and a test
 * that called the award path directly would prove nothing about the path a real
 * finished game takes.
 */

type Event = { memberId: string; type: string; points: number; subject: string; dayKey: string };
/** One finished game the fake database holds, for the rivalry read. */
type Past = { id: string; variant: string; blackMemberId: string; whiteMemberId: string; winner: string };

let events: Event[] = [];
let past: Past[] = [];
/** `ownerId\0buddyId`, both member ids, as the Buddy table's unique key really is. */
let buddies: Set<string> = new Set();
/** `Player` rows on the ladder of people, for the upset bonus. A member may hold two. */
let players: { memberId: string; rating: number; ratedGames: number; key?: string; updatedAt?: Date }[] = [];
const members = new Map<
  string,
  {
    id: string;
    email: string | null;
    botTier: string | null;
    timeZone: string;
    xp: number;
    xpFlash: unknown;
    xpLastAt: Date | null;
    playedStreakKind: string | null;
    playedStreakCount: number;
  }
>();

function keyOf(row: { memberId: string; type: string; subject: string }): string {
  return `${row.memberId}\0${row.type}\0${row.subject}`;
}

const prismaFake = {
  player: {
    findMany: async ({ where }: { where: { memberId: { in: string[] } } }) =>
      players
        .filter((row) => where.memberId.in.includes(row.memberId))
        .map((row, index) => ({ key: `row-${index}`, updatedAt: new Date(0), ...row })),
  },
  buddy: {
    findUnique: async ({ where }: { where: { ownerId_buddyId: { ownerId: string; buddyId: string } } }) =>
      buddies.has(`${where.ownerId_buddyId.ownerId}\0${where.ownerId_buddyId.buddyId}`)
        ? { ownerId: where.ownerId_buddyId.ownerId }
        : null,
  },
  game: {
    /*
     * The rivalry read behind `revengeWin`, restated here as the OR the live
     * query uses: a finished game of this variant that this member lost to that
     * member, and never this game.
     */
    findFirst: async ({ where }: { where: Record<string, unknown> }) => {
      const clauses = (where.OR ?? []) as { blackMemberId: string; whiteMemberId: string; winner: string }[];
      const not = (where.id as { not?: string } | undefined)?.not;
      return (
        past.find(
          (row) =>
            row.id !== not &&
            row.variant === where.variant &&
            clauses.some(
              (clause) =>
                clause.blackMemberId === row.blackMemberId &&
                clause.whiteMemberId === row.whiteMemberId &&
                clause.winner === row.winner,
            ),
        ) ?? null
      );
    },
  },
  member: {
    findUnique: async ({ where }: { where: { id: string } }) => members.get(where.id) ?? null,
    findMany: async ({ where }: { where: { id: { in: string[] } } }) =>
      where.id.in.flatMap((id) => {
        const row = members.get(id);
        return row === undefined ? [] : [row];
      }),
    update: ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
      const row = members.get(where.id);
      if (row === undefined) throw new Error("no member");
      const increment = (data.xp as { increment?: number } | undefined)?.increment ?? 0;
      row.xp += increment;
      if ("xpFlash" in data) row.xpFlash = data.xpFlash;
      if ("xpLastAt" in data) row.xpLastAt = data.xpLastAt as Date | null;
      if (typeof data.playedStreakKind === "string") row.playedStreakKind = data.playedStreakKind;
      if (typeof data.playedStreakCount === "number") row.playedStreakCount = data.playedStreakCount;
      // The real client hands the transaction a promise; applying eagerly and
      // returning a thenable is all either caller here does with it.
      return { then: (resolve: (value: unknown) => unknown) => resolve(row) };
    },
  },
  xpEvent: {
    createMany: async ({ data, skipDuplicates }: { data: Event[]; skipDuplicates?: boolean }) => {
      let count = 0;
      for (const row of data) {
        if (events.some((held) => keyOf(held) === keyOf(row))) {
          if (skipDuplicates !== true) throw new Error("unique violation");
          continue;
        }
        events.push({ ...row });
        count += 1;
      }
      return { count };
    },
    groupBy: async ({ where }: { where: { memberId: string; dayKey: string; type: { in: string[] } } }) => {
      const counts = new Map<string, number>();
      for (const row of events) {
        if (row.memberId !== where.memberId || row.dayKey !== where.dayKey) continue;
        if (!where.type.in.includes(row.type)) continue;
        counts.set(row.type, (counts.get(row.type) ?? 0) + 1);
      }
      return [...counts.entries()].map(([type, count]) => ({ type, _count: { _all: count } }));
    },
    count: async ({ where }: { where: { memberId: string; type: string; subject?: { in: string[] } } }) =>
      events.filter(
        (row) =>
          row.memberId === where.memberId &&
          row.type === where.type &&
          (where.subject === undefined || where.subject.in.includes(row.subject)),
      ).length,
    /*
     * The subjects a member holds of one kind. `awardCollected` reads these
     * rather than counting rows wherever two of the things can have MERGED —
     * the families did on 2026-09-22 — so that eight rows standing for seven
     * families are counted as seven.
     */
    findMany: async ({ where }: { where: { memberId: string; type: string } }) =>
      events
        .filter((row) => row.memberId === where.memberId && row.type === where.type)
        .map((row) => ({ subject: row.subject })),
  },
  $transaction: async (input: unknown) =>
    typeof input === "function"
      ? (input as (tx: unknown) => Promise<unknown>)(prismaFake)
      : Promise.all(input as Promise<unknown>[]),
};

vi.mock("@/lib/prisma", () => ({ prisma: prismaFake }));

/* The site's news rides the same writes and is `siteNewsWrite.test.ts`'s to
   test; answered here so this file's errors are about this file. */
vi.mock("@/lib/feed/siteNewsWrite", () => ({
  tellFinishedGame: async () => {},
  leaderBefore: async () => undefined,
  tellFirstPlace: async () => {},
  bestBefore: async () => undefined,
  tellSolve: async () => {},
}));

const { recordPlayed } = await import("@/lib/rating/playedRun");
const { awardFinishedGameXp } = await import("./xpGameServer");
// After the mock, like the two above: the awarder reads the faked database.
const { awardXp } = await import("./awardXp");
const { puzzleAwards } = await import("./xpPuzzle");

function member(
  id: string,
  extra: { botTier?: string | null; email?: string; run?: { kind: string; count: number } } = {},
) {
  members.set(id, {
    id,
    email: extra.email ?? null,
    botTier: extra.botTier ?? null,
    timeZone: "",
    xp: 0,
    xpFlash: null,
    xpLastAt: null,
    playedStreakKind: extra.run?.kind ?? null,
    playedStreakCount: extra.run?.count ?? 0,
  });
}

let nextId = 0;
function finished(input: {
  black: string | null;
  white: string | null;
  winner: "black" | "white" | null;
  variant?: string;
  moveCount?: number;
  id?: string;
  rated?: boolean;
  hotSeat?: boolean;
}) {
  nextId += 1;
  return {
    id: input.id ?? `g${nextId}`,
    blackMemberId: input.black,
    whiteMemberId: input.white,
    winner: input.winner,
    variant: input.variant ?? RULE_VARIANTS.reversi,
    moveCount: input.moveCount ?? 10,
    /* Rated, at two screens, between two names: a game the ladder counts,
       unless a case says otherwise. */
    rated: input.rated ?? true,
    hotSeat: input.hotSeat ?? false,
    handicap: NO_HANDICAP,
    headStart: NO_HEAD_START,
    blackName: `Black ${input.black ?? "nobody"}`,
    whiteName: `White ${input.white ?? "nobody"}`,
  };
}

/** What one member holds in the ledger, as `type subject` pairs. */
function ledger(memberId: string): string[] {
  return events.filter((row) => row.memberId === memberId).map((row) => `${row.type} ${row.subject}`);
}

function paid(memberId: string, type: string): number {
  return events.filter((row) => row.memberId === memberId && row.type === type).length;
}

/**
 * A Wednesday, and the reason it is stated rather than left to the machine.
 *
 * `weekendGame` fires on a game finished at the weekend, so a suite run on a
 * Saturday pays an extra award in every case that asserts what a game paid —
 * which is a test that passes or fails by the day of the week, and it did
 * exactly that the afternoon it was written. The weekend's own cases hand
 * `awardFinishedGameXp` the instant they mean.
 *
 * Only `Date` is faked. The timers are real, because everything here awaits.
 */
const MIDWEEK = new Date("2026-09-09T12:00:00Z");

beforeEach(() => {
  vi.useFakeTimers({ now: MIDWEEK, toFake: ["Date"] });
  events = [];
  past = [];
  buddies = new Set();
  players = [];
  members.clear();
  nextId = 0;
});

afterEach(() => {
  vi.useRealTimers();
});

describe("a finished game, paid once", () => {
  it("writes the finish, the first game, the tour and the win", async () => {
    member("winner");
    member("loser");

    await recordPlayed(finished({ black: "winner", white: "loser", winner: "black", id: "one" }));

    expect(ledger("winner")).toEqual([
      "gameFinished one",
      "firstGameEver ",
      "firstOfVariant reversi",
      "firstOfFamily flips",
      "gameWon one",
      "wonVsPerson one",
      "firstWinAtVariant reversi",
    ]);
    expect(ledger("loser")).toEqual([
      "gameFinished one",
      "firstGameEver ",
      "firstOfVariant reversi",
      "firstOfFamily flips",
    ]);
  });

  it("writes nothing a second time when the same ending fires again", async () => {
    // Three of the four endings can fire for one game — a move that wins, then a
    // timeout claimed on the already-finished row — and bots replay endings. The
    // subject is what makes the second one cost nothing.
    member("a");
    member("b");
    const one = finished({ black: "a", white: "b", winner: "white", id: "twice" });

    await recordPlayed(one);
    const after = [...ledger("a")];
    await recordPlayed(one);
    await recordPlayed(one);

    expect(ledger("a")).toEqual(after);
    expect(paid("a", "gameFinished")).toBe(1);
    expect(paid("b", "gameWon")).toBe(1);
  });

  it("pays the total once, so the column agrees with the ledger", async () => {
    member("a");
    member("b");
    const one = finished({ black: "a", white: "b", winner: "black", id: "sum" });

    await recordPlayed(one);
    await recordPlayed(one);

    const owed = events
      .filter((row) => row.memberId === "a")
      .reduce((total, row) => total + row.points, 0);
    expect(members.get("a")?.xp).toBe(owed);
  });

  it("pays a computer player from the writer like anyone — the owner: bots have XP", async () => {
    // This used to assert the writer paid a program nothing. The owner, on the live
    // site: "i still don't see Levels for all equally and bots don't have XP".
    // A program beating a person is paid the finish, the win and the win over
    // a person, from the same game-end write that pays the person.
    member("person");
    member("meijin", { botTier: "meijin" });

    await recordPlayed(finished({ black: "meijin", white: "person", winner: "black" }));

    expect(ledger("meijin")).toContain("gameWon g1");
    expect(ledger("meijin")).toContain("wonVsPerson g1");
    expect(ledger("person").length).toBeGreaterThan(0);
  });

  it("pays a program that beats another program the grade it beat, and never the grade it is", async () => {
    // A program beating a program is a normal win under the same rules, and
    // gradeBeaten is keyed on the beaten grade — so Meijin over Kyu is paid
    // "kyu", and a game a program plays against itself pays no grade at all:
    // `otherSeat` answers null when both seats are one member.
    member("meijin", { botTier: "meijin" });
    member("kyu", { botTier: "kyu" });

    await recordPlayed(finished({ black: "meijin", white: "kyu", winner: "black" }));
    await recordPlayed(finished({ black: "meijin", white: "meijin", winner: "black", id: "g2" }));

    expect(ledger("meijin")).toContain("gradeBeaten kyu");
    expect(ledger("meijin")).not.toContain("gradeBeaten meijin");
    expect(ledger("meijin").filter((one) => one.startsWith("gradeBeaten"))).toEqual(["gradeBeaten kyu"]);
    // And the program beaten is paid the finish, like anyone who lost.
    expect(ledger("kyu")).toContain("gameFinished g1");
  });
});

describe("a different subject is a different award", () => {
  it("pays a first game of each variant, and one first game ever", async () => {
    member("tourist");

    await recordPlayed(finished({ black: "tourist", white: null, winner: "black", variant: RULE_VARIANTS.hex }));
    await recordPlayed(finished({ black: "tourist", white: null, winner: "black", variant: RULE_VARIANTS.reversi }));
    await recordPlayed(finished({ black: "tourist", white: null, winner: "black", variant: RULE_VARIANTS.hex }));

    expect(paid("tourist", "firstOfVariant")).toBe(2);
    expect(paid("tourist", "firstGameEver")).toBe(1);
    // Hex is in Territory and races and Reversi in Turn and take, so two
    // families were met. (It was Halma beside Hex until the races joined
    // Territory on 2026-09-24, which made the pair one family.)
    expect(paid("tourist", "firstOfFamily")).toBe(2);
  });

  it("pays a family once however many of its games are played", async () => {
    member("reader");
    const flips = GAME_FAMILIES.find((family) => family.key === "flips");

    for (const variant of flips?.games ?? []) {
      await recordPlayed(finished({ black: "reader", white: null, winner: null, variant }));
    }

    expect(paid("reader", "firstOfFamily")).toBe(1);
    expect(paid("reader", "firstOfVariant")).toBe(flips?.games.length);
  });
});

describe("winning, through the writer", () => {
  it("pays the person, the buddy, and the first win at that game", async () => {
    member("me", { email: "me@example.test" });
    // No address: a buddy who came in with an invite code is a buddy all the same.
    member("pal", {});
    // The buddy list is keyed by member ids, which is what a seat holds, so the
    // row is written as the two ids and read the same way — no address involved.
    buddies.add("me\0pal");

    await recordPlayed(finished({ black: "me", white: "pal", winner: "black", id: "beat-pal" }));

    expect(ledger("me")).toEqual([
      "gameFinished beat-pal",
      "firstGameEver ",
      "firstOfVariant reversi",
      "firstOfFamily flips",
      "gameWon beat-pal",
      "wonVsPerson beat-pal",
      "wonVsBuddy beat-pal",
      "firstWinAtVariant reversi",
    ]);
  });

  it("says nothing about a buddy who is not on the list", async () => {
    member("me", { email: "me@example.test" });
    member("stranger", { email: "them@example.test" });

    await recordPlayed(finished({ black: "me", white: "stranger", winner: "black" }));

    expect(ledger("me")).toContain("wonVsPerson " + events[0].subject);
    expect(paid("me", "wonVsBuddy")).toBe(0);
  });

  it("pays the turn-around once, keyed on the rivalry and the game", async () => {
    member("me", { email: "me@example.test" });
    member("rival", { email: "rival@example.test" });
    // They beat me at Reversi last week: I held white, they held black and won.
    past = [{ id: "old", variant: "reversi", blackMemberId: "rival", whiteMemberId: "me", winner: "black" }];

    await recordPlayed(finished({ black: "me", white: "rival", winner: "black", id: "turned" }));
    await recordPlayed(finished({ black: "rival", white: "me", winner: "white", id: "again" }));

    expect(paid("me", "revengeWin")).toBe(1);
    expect(ledger("me")).toContain("revengeWin rival:reversi");
    // And the loser of those two got nothing for a turn-around they did not make.
    expect(paid("rival", "revengeWin")).toBe(0);
  });

  it("pays a turn-around at each game separately", async () => {
    member("me", { email: "me@example.test" });
    member("rival", { email: "rival@example.test" });
    past = [
      { id: "o1", variant: "reversi", blackMemberId: "rival", whiteMemberId: "me", winner: "black" },
      { id: "o2", variant: "hex", blackMemberId: "rival", whiteMemberId: "me", winner: "black" },
    ];

    await recordPlayed(finished({ black: "me", white: "rival", winner: "black", variant: RULE_VARIANTS.reversi }));
    await recordPlayed(finished({ black: "me", white: "rival", winner: "black", variant: RULE_VARIANTS.hex }));

    expect(paid("me", "revengeWin")).toBe(2);
  });

  it("reads three things, and only for a win over a person", async () => {
    /*
     * WHAT A FINISHED GAME COSTS BEYOND THE WRITES IT ALREADY MADE, counted
     * rather than claimed. The buddy list and the rivalry are the two facts a
     * finished game does not already know, and they are the price of exactly two
     * awards — so a draw pays nothing for them, and neither does a win over a
     * program, whose grade is answered by a pure function.
     */
    member("me", { email: "me@example.test" });
    member("them", { email: "them@example.test" });
    member(BOT_MEMBERS.kyu.id, { botTier: "kyu" });
    let reads = 0;
    const buddyRead = prismaFake.buddy.findUnique;
    const rivalryRead = prismaFake.game.findFirst;
    prismaFake.buddy.findUnique = async (args) => {
      reads += 1;
      return buddyRead(args);
    };
    prismaFake.game.findFirst = async (args) => {
      reads += 1;
      return rivalryRead(args);
    };
    const ratingsRead = prismaFake.player.findMany;
    prismaFake.player.findMany = async (args) => {
      reads += 1;
      return ratingsRead(args);
    };

    await recordPlayed(finished({ black: "me", white: "them", winner: null, id: "drawn" }));
    const afterDraw = reads;
    await recordPlayed(finished({ black: "me", white: BOT_MEMBERS.kyu.id, winner: "black", id: "bot" }));
    const afterBot = reads;
    await recordPlayed(finished({ black: "me", white: "them", winner: "black", id: "won" }));

    prismaFake.buddy.findUnique = buddyRead;
    prismaFake.game.findFirst = rivalryRead;
    prismaFake.player.findMany = ratingsRead;
    // Two seats, neither of which won: nothing to ask about the other one.
    expect(afterDraw).toBe(0);
    expect(afterBot).toBe(0);
    // One buddy read, one rivalry read and one read of both ratings, for the one
    // side that beat a person.
    expect(reads).toBe(3);
  });
});

describe("a run of wins, through the writer", () => {
  it("pays the milestone off the run the writer is already keeping", async () => {
    // The run comes out of the very columns `recordPlayed` writes, so the
    // milestone and the column cannot disagree. Two wins in hand, and this one
    // is the third.
    member("hot", { run: { kind: "win", count: 2 } });

    await recordPlayed(finished({ black: "hot", white: null, winner: "black", id: "third" }));

    expect(ledger("hot")).toContain("winStreak3 third");
    expect(members.get("hot")?.playedStreakCount).toBe(3);
  });

  it("pays a later run again, because it is keyed on the game", async () => {
    member("hot", { run: { kind: "win", count: 2 } });

    await recordPlayed(finished({ black: "hot", white: null, winner: "black", id: "one" }));
    // A loss ends it, then three more wins.
    await recordPlayed(finished({ black: "hot", white: null, winner: "white", id: "two" }));
    for (const id of ["three", "four", "five"]) {
      await recordPlayed(finished({ black: "hot", white: null, winner: "black", id }));
    }

    expect(paid("hot", "winStreak3")).toBe(2);
  });

  it("pays nothing at four", async () => {
    member("warm", { run: { kind: "win", count: 3 } });

    await recordPlayed(finished({ black: "warm", white: null, winner: "black" }));

    expect(paid("warm", "winStreak3")).toBe(0);
    expect(paid("warm", "winStreak5")).toBe(0);
  });
});

describe("the computer ladder, through the writer", () => {
  it("pays each grade once and the lot when the fifth falls", async () => {
    member("climber");
    for (const tier of BOT_TIER_LIST) {
      member(BOT_MEMBERS[tier].id, { botTier: tier });
      // Twice each: the second win over a grade already beaten pays nothing.
      for (const round of [1, 2]) {
        await recordPlayed(
          finished({
            black: "climber",
            white: BOT_MEMBERS[tier].id,
            winner: "black",
            id: `${tier}-${round}`,
          }),
        );
      }
    }

    expect(paid("climber", "gradeBeaten")).toBe(BOT_TIER_LIST.length);
    expect(paid("climber", "everyGradeBeaten")).toBe(1);
    // A grade is not a person, however many games it plays.
    expect(paid("climber", "wonVsPerson")).toBe(0);
  });

  it("does not count the specialists towards the five", async () => {
    member("hunter");
    for (const tier of BOT_SPECIALIST_LIST) {
      member(BOT_MEMBERS[tier].id, { botTier: tier });
      await recordPlayed(
        finished({ black: "hunter", white: BOT_MEMBERS[tier].id, winner: "black", id: `${tier}-1` }),
      );
    }

    expect(paid("hunter", "specialistBeaten")).toBe(BOT_SPECIALIST_LIST.length);
    expect(paid("hunter", "gradeBeaten")).toBe(0);
    expect(paid("hunter", "everyGradeBeaten")).toBe(0);
  });
});

describe("a game at the weekend", () => {
  /*
   * `now` is passed in rather than faked with a clock, because the question is
   * not what time it is — it is whose Saturday it is. The same instant is
   * Sunday morning in Tokyo and Saturday afternoon in Vancouver, and a member in
   * Tallinn is on a third answer.
   */
  const saturday = new Date("2026-09-12T12:00:00Z");
  const wednesday = new Date("2026-09-09T12:00:00Z");

  function side(memberId: string, timeZone: string) {
    return { memberId, email: null, name: null, timeZone, outcome: "win" as const, run: null };
  }
  const game = {
    id: "weekend",
    variant: RULE_VARIANTS.reversi,
    moveCount: 8,
    blackMemberId: "player",
    whiteMemberId: null,
    ladderCounts: null,
  };

  it("pays once a weekend, not once a game", async () => {
    member("player");

    await awardFinishedGameXp(game, [side("player", "")], saturday);
    await awardFinishedGameXp({ ...game, id: "sunday" }, [side("player", "")], new Date("2026-09-13T12:00:00Z"));

    expect(paid("player", "weekendGame")).toBe(1);
    // The ISO week runs Monday to Sunday, so a Saturday and the Sunday after it
    // are one weekend — which is the whole reason the week is the subject and a
    // made-up "weekend id" is not.
    expect(ledger("player")).toContain("weekendGame 2026-W37");
  });

  it("pays again the following weekend", async () => {
    member("player");

    await awardFinishedGameXp(game, [side("player", "")], saturday);
    await awardFinishedGameXp({ ...game, id: "next" }, [side("player", "")], new Date("2026-09-19T12:00:00Z"));

    expect(paid("player", "weekendGame")).toBe(2);
  });

  it("pays nothing midweek", async () => {
    member("player");
    await awardFinishedGameXp(game, [side("player", "")], wednesday);
    expect(paid("player", "weekendGame")).toBe(0);
  });

  it("reads the weekend in the member's own zone", async () => {
    // 21:00 UTC on Sunday is already Monday in Tokyo: the weekend is over for
    // that member and not for a member in Vancouver, where it is Sunday
    // afternoon.
    member("tokyo");
    member("vancouver");
    const sundayNight = new Date("2026-09-13T21:00:00Z");

    await awardFinishedGameXp(game, [side("tokyo", "Asia/Tokyo")], sundayNight);
    await awardFinishedGameXp(game, [side("vancouver", "America/Vancouver")], sundayNight);

    expect(paid("tokyo", "weekendGame")).toBe(0);
    expect(paid("vancouver", "weekendGame")).toBe(1);
  });
});

/** The family with the fewest games a member can WIN. Never the puzzles, which are solved. */
function smallestFamily(): (typeof GAME_FAMILIES)[number] {
  return GAME_FAMILIES.filter((family) => boardGamesOf(family).length >= 2).sort(
    (one, two) => one.games.length - two.games.length,
  )[0];
}

/** Every puzzle solved: the games on the tour no finished game can meet. */
async function solvedAPuzzle(memberId: string): Promise<void> {
  for (const kind of PUZZLE_KIND_LIST) await awardXp({ memberId, awards: puzzleAwards(kind, 4, "1..4.3..2.1..4.3") });
}

describe("the tour's two bonuses", () => {
  it("pays every-family and every-game once the last one is in", async () => {
    member("completer");
    await solvedAPuzzle("completer");

    for (const variant of RULE_VARIANT_LIST) {
      await recordPlayed(finished({ black: "completer", white: null, winner: "black", variant }));
    }

    expect(paid("completer", "everyVariantPlayed")).toBe(1);
    expect(paid("completer", "everyFamilyPlayed")).toBe(1);
    expect(paid("completer", "firstOfVariant")).toBe(RULE_VARIANT_LIST.length + PUZZLE_KIND_LIST.length);
  });

  it("pays them even though the day's allowance stopped the finishes", async () => {
    // The allowance gates the RESULT awards and never a milestone: finishing
    // your seventh game of the day is worth nothing, and playing your
    // thirty-ninth game of something new on the same day is worth 500. Telling
    // somebody nothing happened is the failure a cap exists to prevent.
    member("busy");
    await solvedAPuzzle("busy");

    for (const variant of RULE_VARIANT_LIST) {
      await recordPlayed(finished({ black: "busy", white: null, winner: "black", variant }));
    }

    expect(paid("busy", "gameFinished")).toBe(XP_EVENT_SPECS.gameFinished.cap);
    expect(paid("busy", "everyVariantPlayed")).toBe(1);
  });

  it("says nothing until the set is complete", async () => {
    member("nearly");

    for (const variant of RULE_VARIANT_LIST.slice(0, RULE_VARIANT_LIST.length - 1)) {
      await recordPlayed(finished({ black: "nearly", white: null, winner: "black", variant }));
    }

    expect(paid("nearly", "everyVariantPlayed")).toBe(0);
  });

  it("counts nothing on a game that met nothing new", async () => {
    // The count runs only when a first-of was just paid, which is at most
    // thirty-nine times in a member's life. Every other finished game asks
    // nothing at all. Three on this member's first game, because it was a WIN:
    // a first game of a variant, of a family, and a first win at a variant —
    // the one that can complete a family won.
    //
    // BOTH READS ARE COUNTED, not just `count`. The families' collection is
    // read with `findMany` since they were merged, because rows and things
    // stopped being the same number; watching only `count` would have let the
    // family's ask move to the other method and read as one ask fewer, which is
    // this test passing while the site does more work rather than less.
    member("regular");
    const beforeCount = prismaFake.xpEvent.count;
    const beforeMany = prismaFake.xpEvent.findMany;
    let asks = 0;
    prismaFake.xpEvent.count = async (args: { where: { memberId: string; type: string; subject?: { in: string[] } } }) => {
      asks += 1;
      return beforeCount(args);
    };
    prismaFake.xpEvent.findMany = async (args: { where: { memberId: string; type: string } }) => {
      asks += 1;
      return beforeMany(args);
    };

    await recordPlayed(finished({ black: "regular", white: null, winner: "black" }));
    const afterFirst = asks;
    await recordPlayed(finished({ black: "regular", white: null, winner: "black" }));

    prismaFake.xpEvent.count = beforeCount;
    prismaFake.xpEvent.findMany = beforeMany;
    expect(afterFirst).toBe(3);
    expect(asks).toBe(afterFirst);
  });
});

describe("beating somebody better than you, through the writer", () => {
  const ESTABLISHED = 20;
  const BANDS = ["upsetWin", "bigUpsetWin", "giantKilled"];

  it("pays the band off the ratings the two carried into the game, and takes nothing from the loser", async () => {
    member("me");
    member("strong");
    players = [
      { memberId: "me", rating: 1500, ratedGames: ESTABLISHED },
      { memberId: "strong", rating: 1850, ratedGames: ESTABLISHED },
    ];

    await recordPlayed(finished({ black: "me", white: "strong", winner: "black", id: "upset" }));

    expect(ledger("me")).toContain("giantKilled upset");
    expect(paid("strong", "gameFinished")).toBe(1);
    expect(events.every((row) => row.points > 0)).toBe(true);
    for (const who of ["me", "strong"]) {
      const owed = events.filter((row) => row.memberId === who).reduce((sum, row) => sum + row.points, 0);
      expect(members.get(who)?.xp, who).toBe(owed);
    }
  });

  it("pays nothing over a newcomer, however high their rating sits", async () => {
    member("me");
    member("new");
    players = [
      { memberId: "me", rating: 1400, ratedGames: ESTABLISHED },
      { memberId: "new", rating: 1900, ratedGames: 5 },
    ];

    await recordPlayed(finished({ black: "me", white: "new", winner: "black" }));

    for (const band of BANDS) expect(paid("me", band), band).toBe(0);
    expect(paid("me", "wonVsPerson")).toBe(1);
  });

  it("reads the member's own record, as the player page does, when a member holds two", async () => {
    // A record is keyed by the name it was earned under, so a member who played
    // under two names owns two rows. `ownedRow` chooses, for this read and the
    // player page alike: here the row touched most recently, so an old name's
    // record from long ago loses to the one played under since.
    member("me");
    member("them");
    players = [
      { memberId: "me", rating: 1500, ratedGames: ESTABLISHED },
      { memberId: "them", key: "old-name", rating: 2400, ratedGames: 40, updatedAt: new Date("2026-01-01T00:00:00Z") },
      { memberId: "them", key: "new-name", rating: 1520, ratedGames: 20, updatedAt: new Date("2026-09-01T00:00:00Z") },
    ];

    await recordPlayed(finished({ black: "me", white: "them", winner: "black" }));

    for (const band of BANDS) expect(paid("me", band), band).toBe(0);
  });

  it("pays the win and no bonus when the ratings cannot be read", async () => {
    member("me");
    member("them");
    const read = prismaFake.player.findMany;
    prismaFake.player.findMany = async () => {
      throw new Error("the database is down");
    };
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);

    await recordPlayed(finished({ black: "me", white: "them", winner: "black" }));

    prismaFake.player.findMany = read;
    quiet.mockRestore();
    expect(paid("me", "wonVsPerson")).toBe(1);
    for (const band of BANDS) expect(paid("me", band), band).toBe(0);
  });

  it("an unrated win over a much stronger established opponent pays the ordinary win and no upset", async () => {
    // The open door this closes: two people agreeing to play friendlies could
    // otherwise trade up to 1,550 XP a day across a gap no rated game tested.
    member("me");
    member("strong");
    players = [
      { memberId: "me", rating: 1300, ratedGames: ESTABLISHED },
      { memberId: "strong", rating: 2100, ratedGames: ESTABLISHED },
    ];
    let ratingReads = 0;
    const read = prismaFake.player.findMany;
    prismaFake.player.findMany = async (args) => {
      ratingReads += 1;
      return read(args);
    };

    await recordPlayed(finished({ black: "me", white: "strong", winner: "black", id: "friendly", rated: false }));

    prismaFake.player.findMany = read;
    expect(ledger("me")).toEqual(
      expect.arrayContaining(["gameFinished friendly", "gameWon friendly", "wonVsPerson friendly"]),
    );
    for (const band of BANDS) expect(paid("me", band), band).toBe(0);
    // Not even asked: a game the ladder does not count reads no ratings.
    expect(ratingReads).toBe(0);
  });

  it("pays no upset on a rated game the ladder refuses: one screen, or one name on both seats", async () => {
    member("me");
    member("strong");
    players = [
      { memberId: "me", rating: 1300, ratedGames: ESTABLISHED },
      { memberId: "strong", rating: 2100, ratedGames: ESTABLISHED },
    ];

    await recordPlayed(finished({ black: "me", white: "strong", winner: "black", id: "one-screen", hotSeat: true }));
    await recordPlayed({
      ...finished({ black: "me", white: "strong", winner: "black", id: "one-name" }),
      blackName: "Twin",
      whiteName: "Twin",
    });

    for (const band of BANDS) expect(paid("me", band), band).toBe(0);
    expect(paid("me", "wonVsPerson")).toBe(2);
  });

  it("reads the ladder of people, by the pool's own column names", () => {
    // `ratingsAsTheyStood` selects `rating` and `ratedGames`. If the people
    // pool ever moves to other columns, this is what says the read moved too.
    expect(POOL_COLUMNS.people.rating).toBe("rating");
    expect(POOL_COLUMNS.people.ratedGames).toBe("ratedGames");
  });
});

describe("a family won, through the writer", () => {
  it("pays on the win that completes a family, once, keyed on the family", async () => {
    member("me");
    /*
     * The smallest family on the table, which is the shortest thing that can
     * be completed. It was Captures until 2026-09-22, when Captures was folded
     * into Turn and take and its six Reversi variants came with it, and Races
     * (two games) until 2026-09-24, when the races joined Territory — a family
     * of eight is a long way round for a test about the completing win, so
     * the family is read from the table rather than named.
     */
    const smallest = smallestFamily();
    const games = smallest.games;
    expect(games.length).toBeGreaterThanOrEqual(2);

    for (const variant of games) {
      await recordPlayed(finished({ black: "me", white: null, winner: "black", variant }));
    }
    await recordPlayed(finished({ black: "me", white: null, winner: "black", variant: games[0] }));

    expect(paid("me", "everyVariantWonInFamily")).toBe(1);
    expect(ledger("me")).toContain(`everyVariantWonInFamily ${smallest.key}`);
    expect(events.find((row) => row.type === "everyVariantWonInFamily")?.points).toBe(300);
  });

  it("pays nothing for a family played through but not won through", async () => {
    member("me");
    const games = smallestFamily().games;

    await recordPlayed(finished({ black: "me", white: null, winner: "white", variant: games[0] }));
    for (const variant of games.slice(1)) {
      await recordPlayed(finished({ black: "me", white: null, winner: "black", variant }));
    }

    expect(paid("me", "firstOfFamily")).toBe(1);
    expect(paid("me", "everyVariantWonInFamily")).toBe(0);
  });

  it("pays no family award for one win at a family with more games in it", async () => {
    // Hex WAS the whole of Connections, and a family of one completes itself on
    // its first win — already paid twice over, and 300 more would make that one
    // win about 510 XP. It sits with Go under Territory since 2026-09-22, so
    // there is no family of one left to test against and the same game now
    // holds the rule beside it: one win of two completes nothing.
    member("me");

    await recordPlayed(finished({ black: "me", white: null, winner: "black", variant: RULE_VARIANTS.hex }));

    expect(ledger("me")).toContain("firstWinAtVariant hex");
    expect(paid("me", "everyVariantWonInFamily")).toBe(0);
  });
});
