import { describe, expect, it } from "vitest";

import { GAME_FAMILIES, RECORDED_FAMILIES, boardGamesOf, familyKeyOf } from "@/lib/gomoku/families";
import { PUZZLE_KIND_LIST } from "@/lib/puzzles/puzzles.constants";
import { RULE_VARIANTS, RULE_VARIANT_LIST } from "@/lib/gomoku/gomoku.constants";
import { BOT_SPECIALIST_LIST, BOT_TIERS, BOT_TIER_LIST } from "@/lib/gomoku/opponent.constants";
import { STREAK_KINDS, type Streak } from "@/lib/rating/streak";

import { XP_LONG_GAME_MOVES, XP_WIN_STREAK_MILESTONES } from "./xp.constants";
import {
  NO_OPPONENT,
  XP_FAMILY_WON_MIN_GAMES,
  XP_GRADES_TO_BEAT,
  XP_VARIANTS_TO_PLAY,
  familyToWin,
  gameAwards,
  otherSeat,
  variantOf,
  type Opponent,
  type PlayedSideFacts,
} from "./xpGame";

/**
 * What a finished game pays, as a table of cases rather than as a database.
 *
 * The subjects are the half worth testing hardest. A `firstOfVariant` awarded
 * with the game id instead of the variant key would pay thirty-nine times over,
 * and nothing about it would look wrong: the row is valid, the total moves, the
 * toast reads properly. Only the subject says how often an award may happen, so
 * every case below asserts the subject and not merely the type.
 */

/* A game the ladder counts, so the upset cases below are about the gap. */
const game = { id: "k3m9-p2qx", variant: RULE_VARIANTS.reversi as string, moveCount: 12, ladderCounts: true as boolean | null };

/**
 * Nobody in the other seat: an unbound chair, or a member playing themselves.
 *
 * Midweek, too. `weekendWeek` is null in every case except the weekend's own,
 * so no case here can pay a weekend award by accident — a fixture that left it
 * to the calendar would pass or fail by the day of the week the suite ran.
 */
const alone: PlayedSideFacts = {
  outcome: STREAK_KINDS.win,
  run: null,
  opponent: NO_OPPONENT,
  weekendWeek: null,
  sameResultsAtGame: null,
};
/** A person, known not to be a buddy and known never to have won before. */
const person: Opponent = { id: "m-they", tier: null, buddy: false, beatenMeBefore: false, ratings: null };

const won: PlayedSideFacts = { ...alone, outcome: STREAK_KINDS.win };
const lost: PlayedSideFacts = { ...alone, outcome: STREAK_KINDS.loss };
const drawn: PlayedSideFacts = { ...alone, outcome: STREAK_KINDS.draw };

/** A win over somebody, with whatever is known about them laid over the default. */
function beat(over: Partial<Opponent> = {}, run: Streak | null = null): PlayedSideFacts {
  return { ...alone, run, opponent: { ...person, ...over } };
}

/** The types a call asked for, in order. */
function types(input: Parameters<typeof gameAwards>[1], one = game): string[] {
  return gameAwards(one, input).map((award) => award.type);
}

describe("milestones at one game", () => {
  it("pays ten wins on the tenth win, keyed on the game, after everything the win paid", () => {
    const awards = gameAwards(game, { ...won, sameResultsAtGame: 10 });
    expect(awards.at(-1)).toEqual({ type: "wins10", subject: RULE_VARIANTS.reversi });
    expect(gameAwards(game, { ...won, sameResultsAtGame: 11 }).some((one) => one.type === "wins10")).toBe(false);
  });

  it("thanks the loser and the drawer at their own counts, and never on a count nobody read", () => {
    expect(types({ ...lost, sameResultsAtGame: 50 })).toContain("losses50");
    expect(types({ ...drawn, sameResultsAtGame: 10 })).toContain("draws10");
    // Ten losses is not ten wins: the outcome decides which milestone a count is.
    expect(types({ ...lost, sameResultsAtGame: 10 })).not.toContain("wins10");
    expect(types({ ...won, sameResultsAtGame: null })).not.toContain("wins10");
  });

  it("pays nothing at a game this deploy cannot name", () => {
    expect(types({ ...won, sameResultsAtGame: 10 }, { ...game, variant: "noSuchGame" })).not.toContain("wins10");
  });
});

describe("what finishing a game pays", () => {
  it("pays the finish, the first game ever, and the tour — won or lost", () => {
    // A lost game still pays. Seeing a game through is the courtesy
    // correspondence play depends on, and a ladder that only paid winners would
    // be a second rating wearing a different name.
    expect(types(lost)).toEqual([
      "gameFinished",
      "firstGameEver",
      "firstOfVariant",
      "firstOfFamily",
    ]);
    expect(types(drawn)).toEqual(types(lost));
  });

  it("adds the win on top, and changes nothing a finish paid", () => {
    // A win is everything a finish pays plus what winning pays, in that order —
    // never a different list. Alone in the other seat there is nobody to have
    // beaten, so it is the win and the first win at this game and no more.
    expect(types(won)).toEqual([...types(lost), "gameWon", "firstWinAtVariant"]);
  });

  it("keys the finish on the game and the tour on the game's own name", () => {
    const awards = gameAwards(game, won);
    const subjectOf = (type: string) => awards.find((award) => award.type === type)?.subject;

    expect(subjectOf("gameFinished")).toBe("k3m9-p2qx");
    expect(subjectOf("gameWon")).toBe("k3m9-p2qx");
    expect(subjectOf("firstOfVariant")).toBe("reversi");
    expect(subjectOf("firstOfFamily")).toBe("flips");
    // Once ever, about nobody but the member: the subject is left off, and
    // `awardXp` writes `""`. Never null, however it is spelled — Postgres does
    // not consider two nulls equal, so a null subject would let a once-ever
    // award be paid twice with the index present and doing nothing. The stored
    // form is asserted at the writer, in `xpGameServer.test.ts`.
    expect(awards.some((award) => award.type === "firstGameEver")).toBe(true);
    expect(subjectOf("firstGameEver")).toBeUndefined();
  });

  it("puts the finish first, because the allowance is walked in order", () => {
    // `withinAllowance` decides an award marked `ridesAllowance` against
    // whether the finish AHEAD of it was paid. A long game listed before the
    // finish would be decided against a question nobody had answered yet.
    const long = gameAwards({ ...game, moveCount: XP_LONG_GAME_MOVES }, won);
    expect(long[0].type).toBe("gameFinished");
    expect(long.findIndex((award) => award.type === "longGame")).toBeGreaterThan(0);
  });
});

describe("a game at the weekend", () => {
  it("pays for the week it names, and for nothing when there is no week", () => {
    const week = { ...won, weekendWeek: "2026-W37" };
    const awards = gameAwards(game, week);
    expect(awards.find((award) => award.type === "weekendGame")?.subject).toBe("2026-W37");
    // Once a WEEKEND, so the subject is the week and never the game: two games
    // on one Saturday write one row.
    expect(types(won)).not.toContain("weekendGame");
  });

  it("pays nothing for a week that is not one", () => {
    // An empty subject would mean "once ever" — the shape a caller with nothing
    // to say must not be read as. Belt and braces over the type, because the
    // caller computes this from a zone and a clock.
    expect(types({ ...won, weekendWeek: "" })).not.toContain("weekendGame");
  });
});

describe("a long game", () => {
  it("pays past the distance and not before it", () => {
    expect(types(won, { ...game, moveCount: XP_LONG_GAME_MOVES - 1 })).not.toContain("longGame");
    expect(types(won, { ...game, moveCount: XP_LONG_GAME_MOVES })).toContain("longGame");
    expect(types(won, { ...game, moveCount: 300 })).toContain("longGame");
  });

  it("keys it on the game, so one long game pays once however it ended", () => {
    const awards = gameAwards({ ...game, moveCount: 90 }, lost);
    expect(awards.find((award) => award.type === "longGame")?.subject).toBe("k3m9-p2qx");
  });
});

describe("winning against somebody", () => {
  it("pays for the person, and for the buddy on top of that", () => {
    expect(types(beat())).toContain("wonVsPerson");
    expect(types(beat())).not.toContain("wonVsBuddy");
    expect(types(beat({ buddy: true }))).toContain("wonVsBuddy");
  });

  it("pays neither against a program", () => {
    // A grade is beaten, not a person. `gradeBeaten` is what pays for it, and
    // paying `wonVsPerson` as well would make the bots the cheapest people on
    // the site to beat.
    const meijin = types(beat({ tier: BOT_TIERS.meijin }));
    expect(meijin).not.toContain("wonVsPerson");
    expect(meijin).not.toContain("wonVsBuddy");
    expect(meijin).toContain("gradeBeaten");
  });

  it("pays neither when the other seat is nobody", () => {
    // An unbound seat, or a member playing themselves. The owner has played himself;
    // that game is a win over nobody.
    expect(types(won)).not.toContain("wonVsPerson");
    expect(types(beat({ id: null }))).not.toContain("wonVsPerson");
  });

  it("says nothing about a buddy list it could not read", () => {
    // Null is "could not be asked" — a member with no address, or a read that
    // failed — and it must not be read as "not a buddy", nor as one.
    expect(types(beat({ buddy: null }))).not.toContain("wonVsBuddy");
    expect(types(beat({ buddy: null }))).toContain("wonVsPerson");
  });
});

describe("beating somebody better than you", () => {
  /* Both established, so the only thing that differs between cases is the gap.
     The tiers themselves are `xpUpset.test.ts`'s cases. */
  const rated = (mine: number, theirs: number) => ({
    mine: { rating: mine, ratedGames: 20 },
    theirs: { rating: theirs, ratedGames: 20 },
  });
  const BANDS = ["upsetWin", "bigUpsetWin", "giantKilled"];

  it("adds one band beside the person, keyed on the game, and changes nothing else", () => {
    const awards = gameAwards(game, beat({ ratings: rated(1500, 1650) }));
    expect(awards.find((award) => award.type === "upsetWin")).toEqual({ type: "upsetWin", subject: game.id });
    expect(awards.map((award) => award.type)).toEqual(
      types(beat()).flatMap((type) => (type === "wonVsPerson" ? [type, "upsetWin"] : [type])),
    );
  });

  it("pays a weaker or equal person exactly what a win always paid, never less", () => {
    expect(types(beat({ ratings: rated(1700, 1500) }))).toEqual(types(beat()));
    expect(types(beat({ ratings: rated(1600, 1600) }))).toEqual(types(beat()));
  });

  it("pays no upset on a game the ladder does not count, nor where that is not known", () => {
    for (const ladderCounts of [false, null]) {
      const order = gameAwards({ ...game, ladderCounts }, beat({ ratings: rated(1200, 2000) })).map(
        (award) => award.type,
      );
      for (const band of BANDS) expect(order, String(ladderCounts)).not.toContain(band);
      expect(order).toContain("wonVsPerson");
    }
  });

  it("comes after the finish, because it rides the day's allowance", () => {
    const order = types(beat({ ratings: rated(1200, 1900) }));
    expect(order.indexOf("giantKilled")).toBeGreaterThan(order.indexOf("gameFinished"));
  });

  it("never reads a program's rating, and pays nothing on a loss or a draw", () => {
    // A grade is paid by `gradeBeaten`, once; its rating lives in the other pool.
    const bot = types(beat({ tier: BOT_TIERS.meijin, ratings: rated(1200, 2000) }));
    for (const band of BANDS) expect(bot).not.toContain(band);
    const strong = { ...person, ratings: rated(1200, 2000) };
    for (const band of BANDS) {
      expect(types({ ...lost, opponent: strong })).not.toContain(band);
      expect(types({ ...drawn, opponent: strong })).not.toContain(band);
    }
  });
});

describe("the turn-around", () => {
  it("pays once for beating somebody who had beaten you", () => {
    const awards = gameAwards(game, beat({ beatenMeBefore: true }));
    const revenge = awards.find((award) => award.type === "revengeWin");
    // Once per rivalry PER GAME: the opponent and the variant, so turning it
    // around at Reversi and at Hex are two different turn-arounds, and the
    // second win at Reversi is neither.
    expect(revenge?.subject).toBe("m-they:reversi");
  });

  it("stays silent where it was not established", () => {
    expect(types(beat({ beatenMeBefore: false }))).not.toContain("revengeWin");
    // The dangerous one: a history that could not be read must not pay. Treating
    // null as true would pay 30 XP on every win, for a turn-around that never
    // happened, and nothing would report it.
    expect(types(beat({ beatenMeBefore: null }))).not.toContain("revengeWin");
  });

  it("is never paid against a computer, however often it has won", () => {
    expect(types(beat({ tier: BOT_TIERS.kyu, beatenMeBefore: true }))).not.toContain("revengeWin");
  });
});

describe("a run of wins", () => {
  it("pays at three, five and ten, and at nothing else", () => {
    for (const { wins, type } of XP_WIN_STREAK_MILESTONES) {
      expect(types(beat({}, { kind: "win", count: wins })), `${wins}`).toContain(type);
    }
    for (const count of [1, 2, 4, 6, 9, 11, 30]) {
      const asked = types(beat({}, { kind: "win", count }));
      expect(asked.filter((type) => type.startsWith("winStreak")), `${count}`).toEqual([]);
    }
  });

  it("keys it on the game that completed it, so a later run pays again", () => {
    const awards = gameAwards(game, beat({}, { kind: "win", count: 3 }));
    expect(awards.find((award) => award.type === "winStreak3")?.subject).toBe("k3m9-p2qx");
  });

  it("pays nothing for a run of losses or draws, or for no run at all", () => {
    // A draw is its own streak here, as `streak.ts` decides, so a run of three
    // draws is a real run and is not three wins.
    expect(types(beat({}, { kind: "loss", count: 5 }))).not.toContain("winStreak5");
    expect(types(beat({}, { kind: "draw", count: 3 }))).not.toContain("winStreak3");
    expect(types(beat({}, null)).filter((type) => type.startsWith("winStreak"))).toEqual([]);
  });
});

describe("the computer ladder", () => {
  it("pays a grade for each of the five", () => {
    for (const tier of BOT_TIER_LIST) {
      const awards = gameAwards(game, beat({ tier }));
      expect(awards.find((award) => award.type === "gradeBeaten")?.subject, tier).toBe(tier);
    }
    expect(XP_GRADES_TO_BEAT).toBe(5);
  });

  it("pays a specialist rather than a grade for the ones off the ladder", () => {
    for (const tier of BOT_SPECIALIST_LIST) {
      const asked = types(beat({ tier }));
      expect(asked, tier).toContain("specialistBeaten");
      expect(asked, tier).not.toContain("gradeBeaten");
    }
    // Said out loud, so a specialist added or retired is a decision rather than a drift.
    expect(BOT_SPECIALIST_LIST.length).toBe(6);
  });

  it("pays nothing for a grade it does not know", () => {
    // A tier retired, or a row written by a later deploy. An award keyed on a
    // string that is not a grade would sit in the ledger unable to explain
    // itself.
    const asked = types(beat({ tier: "sensei" }));
    expect(asked).not.toContain("gradeBeaten");
    expect(asked).not.toContain("specialistBeaten");
  });
});

describe("who was in the other seat", () => {
  it("is the other id, and nobody for a game against yourself", () => {
    expect(otherSeat({ blackMemberId: "me", whiteMemberId: "them" }, "me")).toBe("them");
    expect(otherSeat({ blackMemberId: "them", whiteMemberId: "me" }, "me")).toBe("them");
    // Not "me", which is what `rematch.ts`'s opponentOf answers here — it is
    // asking a different question, about whom a rematch would be against.
    expect(otherSeat({ blackMemberId: "me", whiteMemberId: "me" }, "me")).toBeNull();
  });

  it("is nobody for an unbound seat, and for a member who was not in the game", () => {
    expect(otherSeat({ blackMemberId: "me", whiteMemberId: null }, "me")).toBeNull();
    expect(otherSeat({ blackMemberId: "a", whiteMemberId: "b" }, "me")).toBeNull();
  });
});

describe("a variant the deploy does not know", () => {
  it("pays the finish and says nothing about a tour it cannot read", () => {
    // `Game.variant` is a plain string column. A row naming something this
    // deploy has never heard of must pay nothing for a first game of it rather
    // than pay under a key that is not a game — a rule that cannot measure
    // must not fire.
    expect(variantOf({ ...game, variant: "shogi" })).toBeNull();
    expect(types(won, { ...game, variant: "shogi" })).toEqual(["gameFinished", "firstGameEver", "gameWon"]);
    expect(types(won, { ...game, variant: "" })).not.toContain("firstOfVariant");
  });
});

describe("the families a win can complete", () => {
  it("is every family of more than one game, and no family of one", () => {
    for (const family of GAME_FAMILIES) {
      for (const variant of family.games) {
        const answer = familyToWin(variant);
        if (boardGamesOf(family).length >= XP_FAMILY_WON_MIN_GAMES) expect(answer?.key, variant).toBe(family.key);
        else expect(answer, variant).toBeNull();
      }
    }
    // A puzzle is solved, never won: its family has nothing to win through.
    expect(familyToWin("numberPlace")).toBeNull();
    /*
     * Hex used to be the clearest family of one and answered null. It sits with
     * Go under Territory now, so it can complete a family like anything else —
     * the case this asserts has moved rather than gone.
     */
    expect(familyToWin(RULE_VARIANTS.hex)?.key).toBe("territory");
    // Ninuki came with Captures when it was folded into Flips, retitled Turn and take.
    expect(familyToWin(RULE_VARIANTS.ninuki)?.key).toBe("flips");
  });

  it("answers nothing for a variant this deploy cannot name", () => {
    expect(familyToWin("somethingRetired")).toBeNull();
  });

  it("counts every family of board games as winnable, and never the puzzles", () => {
    // Nine of eleven when Checkers gained International, Brazilian and Canadian
    // draughts beside it; Territory and Connections were the two that could not
    // be won, each holding one game. They became one family of two on
    // 2026-09-22, so every family on the site can now be won — and the number
    // is read from the table rather than written down, because the next family
    // of one game would have to move it.
    const winnable = GAME_FAMILIES.filter((family) => familyToWin(family.games[0]) !== null);
    expect(winnable).toHaveLength(GAME_FAMILIES.filter((family) => boardGamesOf(family).length > 0).length);
    // Numbers, Logic puzzles, Pencil puzzles, Cards and Word games are families of games for one, which are solved and never won as a family; Party games holds only games that are never recorded.
    expect(winnable.length).toBe(RECORDED_FAMILIES.length - 5);
  });
});

describe("the tour covers the site", () => {
  it("names a family for every game, so no game pays a first-of-family of null", () => {
    for (const variant of RULE_VARIANT_LIST) {
      expect(familyKeyOf(variant), variant).not.toBeNull();
    }
  });

  it("counts the games and the families the bonuses are measured against", () => {
    // The two "all of them" awards are counted against these numbers, so a new
    // game or a new family moves the target rather than leaving somebody holding
    // a set that is complete and unpaid.
    // The puzzles count: "every game played" means every puzzle solved too.
    expect(XP_VARIANTS_TO_PLAY).toBe(RULE_VARIANT_LIST.length + PUZZLE_KIND_LIST.length);
    // Fifty-two since Nine Men's Morris, Breakthrough, Lines of Action and Amazons on 2026-10-30.
    expect(XP_VARIANTS_TO_PLAY).toBe(52 + PUZZLE_KIND_LIST.length);
    // Nine since Other opened with Gomoji on 2026-09-25 — the families a game is played from, which Party games, recording nothing, is not.
    // Ten since Logic puzzles opened with Bridges on 2026-09-28, eleven since Mahjong and twelve since Cards on 2026-09-29, thirteen since Cubes on 2026-09-30, twelve since Mahjong and Cubes became Tiles on 2026-10-01, eleven since Tiles was dissolved into Logic puzzles and Party games the same day.
    // Twelve since Pencil puzzles opened with Shikaku and five more on 2026-10-05.
    expect(RECORDED_FAMILIES.length).toBe(12);
  });

  it("gives every family a key nothing else has, and one that is not its title", () => {
    // The key is what the ledger stores. Two families sharing one would make the
    // second family a family somebody had already met; a key that is the title
    // would re-award 50 XP to everybody the day a family is reworded.
    const keys = GAME_FAMILIES.map((family) => family.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const family of GAME_FAMILIES) {
      expect(family.key).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(family.key).not.toBe(family.title);
    }
  });
});
