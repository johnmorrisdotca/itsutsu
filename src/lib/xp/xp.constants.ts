import type { StreakOutcome } from "@/lib/rating/streak";

import type { XpEventSpec, XpEventType } from "./xp.types";

/**
 * Everything that earns XP on this site, priced, named and explained.
 *
 * One table. Adding an event is one row — the type in `xp.types.ts`, the row
 * here — and `Record<XpEventType, XpEventSpec>` makes a missing one a compile
 * error rather than a blank cell somebody notices in production.
 *
 * **The words are not here.** What an award is called, why it exists and what
 * its toast says are copy, in English and in Japanese, and live beside each
 * other in `xpAwardCopy.constants.ts`, where a row with no Japanese is a
 * compile error too. This table keeps what the economy needs: the price, the
 * kanji heading, and the rules for how often.
 *
 * The reasoning behind every number is in `docs/plans/xp/XP_DESIGN.md`, which is
 * where it belongs: a price is a decision about the whole economy, and a reader
 * checking whether 20 for a win is fair needs the other forty numbers in front
 * of them, not a comment on one.
 *
 * UmaKuma splits this into `XP_AWARDS` and `XP_BONUSES` for readability — a
 * reader should be able to see the routine economy without the exceptional one
 * on top of it. That split buys a merged lookup, an `isXpBonusKind` and two
 * places to remember to add a row. Here `cap` and `ridesAllowance` already say
 * which half a row is in, so a second map would be a third way of saying it.
 *
 * **How often an award may happen is not in this table.** It is in the subject
 * the caller passes, which the unique index on `XpEvent` then enforces. See
 * `XP_SUBJECTS` in `xpSubjects.constants.ts`.
 */

/** The type keys, for a caller that must not spell one as a literal. */
export const XP_EVENTS = {
  joined: "joined",
  dailyVisit: "dailyVisit",
  dayStreak7: "dayStreak7",
  dayStreak30: "dayStreak30",
  dayStreak100: "dayStreak100",
  dayStreak365: "dayStreak365",
  weekendGame: "weekendGame",
  backFromAway: "backFromAway",
  yearHere: "yearHere",
  yearsHere5: "yearsHere5",
  yearsHere10: "yearsHere10",
  firstGameEver: "firstGameEver",
  gameFinished: "gameFinished",
  gameWon: "gameWon",
  wonVsPerson: "wonVsPerson",
  wonVsBuddy: "wonVsBuddy",
  revengeWin: "revengeWin",
  longGame: "longGame",
  comeback: "comeback",
  winStreak3: "winStreak3",
  winStreak5: "winStreak5",
  winStreak10: "winStreak10",
  upsetWin: "upsetWin",
  bigUpsetWin: "bigUpsetWin",
  giantKilled: "giantKilled",
  firstOfVariant: "firstOfVariant",
  firstWinAtVariant: "firstWinAtVariant",
  firstOfFamily: "firstOfFamily",
  everyFamilyPlayed: "everyFamilyPlayed",
  everyVariantPlayed: "everyVariantPlayed",
  everyVariantWonInFamily: "everyVariantWonInFamily",
  puzzleSolved: "puzzleSolved",
  puzzleEnded: "puzzleEnded",
  raceWon: "raceWon",
  wins10: "wins10",
  wins100: "wins100",
  wins250: "wins250",
  wins500: "wins500",
  wins1000: "wins1000",
  losses10: "losses10",
  losses50: "losses50",
  losses100: "losses100",
  losses250: "losses250",
  losses500: "losses500",
  losses1000: "losses1000",
  draws10: "draws10",
  fullHouse: "fullHouse",
  cleanSweepFirst: "cleanSweepFirst",
  cleanSweep: "cleanSweep",
  fullHouseCombo7: "fullHouseCombo7",
  fullHouseCombo15: "fullHouseCombo15",
  fullHouseCombo30: "fullHouseCombo30",
  fullHouseCombo60: "fullHouseCombo60",
  fullHouseCombo120: "fullHouseCombo120",
  fullHouseCombo250: "fullHouseCombo250",
  fullHouseCombo500: "fullHouseCombo500",
  fullHouseCombo1000: "fullHouseCombo1000",
  gradeBeaten: "gradeBeaten",
  everyGradeBeaten: "everyGradeBeaten",
  specialistBeaten: "specialistBeaten",
  firstBuddy: "firstBuddy",
  buddyAdded: "buddyAdded",
  challengeSent: "challengeSent",
  challengeAnswered: "challengeAnswered",
  rematchPlayed: "rematchPlayed",
  forkPlayed: "forkPlayed",
  timeGiven: "timeGiven",
  applauseGiven: "applauseGiven",
  nameSet: "nameSet",
  countrySet: "countrySet",
  bioSet: "bioSet",
  wordsSet: "wordsSet",
  seatClaimedElsewhere: "seatClaimedElsewhere",
} as const satisfies Record<XpEventType, XpEventType>;

/** The whole catalogue, in the order the design argues it. */
export const XP_EVENT_SPECS: Record<XpEventType, XpEventSpec> = {
  /* ── Arriving, and coming back ──────────────────────────────────────────
     Small. Turning up is the habit worth building and not an achievement, and
     the site must never pay more for opening a tab than for playing a game. */

  joined: {
    points: 50,
    kanji: "入会",
  },
  dailyVisit: {
    points: 10,
    kanji: "毎日",
  },
  dayStreak7: {
    points: 150,
    kanji: "七日",
  },
  dayStreak30: {
    points: 750,
    kanji: "三十日",
  },
  dayStreak100: {
    points: 3000,
    kanji: "百日",
  },
  dayStreak365: {
    points: 15000,
    kanji: "一年",
  },
  weekendGame: {
    points: 25,
    kanji: "週末",
  },
  backFromAway: {
    points: 100,
    kanji: "帰還",
  },
  /* A year of membership, and the milestones at five and ten. The owner approved
     them, 2026-09-14, as the same awards a kept record earns for its years on
     another site: "every year on a site gives you something like 1000? with a 5
     year membership bonus 10000? and a 10 year membership 25000?" — applied to
     Itsutsu itself so that a member who never played anywhere else is not worse
     off. They count only with a hundred games played here (`XP_YEAR_AWARDS`). */
  yearHere: {
    points: 1000,
    kanji: "一周年",
  },
  yearsHere5: {
    points: 10000,
    kanji: "五周年",
  },
  yearsHere10: {
    points: 25000,
    kanji: "十周年",
  },

  /* ── Playing ────────────────────────────────────────────────────────────
     A finish pays whether you won or lost, because finishing is the courtesy
     correspondence play depends on. A win pays twice a finish: better, not four
     times better, or the site only rewards the strong. */

  firstGameEver: {
    points: 250,
    kanji: "初局",
  },
  gameFinished: {
    points: 25,
    kanji: "終局",
    cap: 6,
  },
  gameWon: {
    points: 50,
    kanji: "勝利",
    cap: 6,
    ridesAllowance: true,
  },
  wonVsPerson: {
    points: 25,
    kanji: "対人",
    cap: 6,
    ridesAllowance: true,
  },
  wonVsBuddy: {
    points: 40,
    kanji: "友人",
    cap: 6,
    ridesAllowance: true,
  },
  revengeWin: {
    points: 150,
    kanji: "復讐",
  },
  longGame: {
    points: 25,
    kanji: "長局",
    cap: 6,
    ridesAllowance: true,
  },
  comeback: {
    points: 150,
    kanji: "逆転",
  },
  winStreak3: {
    points: 75,
    kanji: "三連勝",
  },
  winStreak5: {
    points: 200,
    kanji: "五連勝",
  },
  winStreak10: {
    points: 600,
    kanji: "十連勝",
  },

  /* ── Beating somebody better than you ───────────────────────────────────
     The owner's rule. One of the three, never two, chosen by `xpUpset.ts` from both
     ratings as they stood going into the game — the gap, and for the top band
     the opponent's own standing too. Priced as bands rather than worked out from
     the gap, so the most a win can add is the top price. Capped and riding the
     allowance because they are paid per game: two friends could otherwise
     trade them, and the cap is what bounds that. */

  upsetWin: {
    points: 100,
    kanji: "番狂わせ",
    cap: 3,
    ridesAllowance: true,
  },
  bigUpsetWin: {
    points: 250,
    kanji: "大番狂わせ",
    cap: 2,
    ridesAllowance: true,
  },
  giantKilled: {
    points: 750,
    kanji: "大物食い",
    cap: 1,
    ridesAllowance: true,
  },

  /* ── The tour ───────────────────────────────────────────────────────────
     Every game and every family, most of them barely played. A first
     of anything is cheap and the SETS are dear: every game played is 5,000, a
     family won is 300, and a single first win is the owner's 10. The six came to
     13,390 XP of the 23,440 available once-only — 2.3% of the ladder, a
     ceiling rather than a treadmill — and to 13,990 of 24,040 once the five
     draughts games joined Checkers, which the climb table in XP_DESIGN.md has
     not yet been redone for. */

  firstOfVariant: {
    points: 50,
    kanji: "初手合",
  },
  firstWinAtVariant: {
    points: 10,
    kanji: "初勝",
  },
  firstOfFamily: {
    points: 150,
    kanji: "初族",
  },
  everyFamilyPlayed: {
    points: 2000,
    kanji: "全族",
  },
  everyVariantPlayed: {
    points: 5000,
    kanji: "全種",
  },
  /* A family won is 300 — twice `firstOfFamily` — and the balance the owner left to us
     ("winning a while famly? i dunno, look at balance and determine"). Winning
     every game in a family is far harder than playing one game of it, so the 20
     it first paid, the owner's "double" a first win, left the harder feat paying less
     than the easier one; twice a family met makes it plainly the bigger
     achievement. NOT paid for a family of one game (Hex, Go): that is
     no completion, its one win is already paid by `firstWinAtVariant` and
     `firstOfFamily`, and 300 more would make a single win worth about 510 XP.
     `familyToWin` in `xpGame.ts` is that rule, live and in the replay alike.
     Every family on the table today can be won; `xp.coverage.test.ts` adds
     the ceiling up from the table. */
  everyVariantWonInFamily: {
    points: 300,
    kanji: "一族制覇",
  },

  /* ── The puzzles ────────────────────────────────────────────────────────
     A puzzle finished is a game seen through, at the same price and under the
     same allowance as `gameFinished`, so a member's evening of Number Place
     is worth an evening of games and no more. Keyed on the puzzle, so the
     same grid pays once however often it is re-entered; a fresh seed is a
     fresh puzzle. Not a win: there is nobody to beat, so no `gameWon` rides
     it, and a puzzle's family cannot be "won" (`familyToWin`). Paid only by
     `POST /api/puzzles/solved`, after the server has checked the grid. */
  puzzleSolved: {
    points: 25,
    kanji: "解決",
    cap: 6,
  },
  /* A word played out to its last guess without being found. The owner,
     2026-09-25: "losing the game should give you 0 points... and you probably
     get at least 1 XP or something." A fifth of `puzzleSolved`, so trying is
     worth something and finding is worth far more; keyed on the grid like the
     solve, so one word pays once, and under the same daily allowance. A
     puzzle whose countdown ran out (`puzzleClock.ts`) is played out too. */
  puzzleEnded: {
    points: 5,
    kanji: "挑戦",
    cap: 6,
  },
  /* A race won: the faster correct solve of two, at `gameWon`'s price and
     keyed on the race, so a race pays its winner once. The loser has their
     `puzzleSolved` for the finish and nothing for the loss, as after a game. */
  raceWon: {
    points: 50,
    kanji: "競解",
  },

  /* ── Milestones at one game ─────────────────────────────────────────────
     The owner, 2026-09-14: "we can also give awards for EACH variant, like 10 WINS,
     100 WINS, 250 wins, 500 wins, 1000 wins - having them also be really
     rewarding. also we should be nice to people with losses maybe. like 100
     losses bonus or something funny. not as much points but something to show
     appreciation for helping out the winners lol". Keyed on the game, once per
     game per member, uncapped because each can happen only once. A fact about
     finished games, so the programs earn them too. The amounts are the
     controller's proposal, AWAITING THE OWNER'S YES. */

  wins10: {
    points: 250,
    kanji: "十勝",
  },
  wins100: {
    points: 2500,
    kanji: "百勝",
  },
  wins250: {
    points: 6000,
    kanji: "二百五十勝",
  },
  wins500: {
    points: 12500,
    kanji: "五百勝",
  },
  wins1000: {
    points: 25000,
    kanji: "千勝",
  },
  losses10: {
    points: 50,
    kanji: "善戦",
  },
  losses50: {
    points: 150,
    kanji: "稽古台",
  },
  losses100: {
    points: 300,
    kanji: "踏み台",
  },
  losses250: {
    points: 750,
    kanji: "好敵手",
  },
  losses500: {
    points: 1500,
    kanji: "不屈",
  },
  losses1000: {
    points: 3000,
    kanji: "根性",
  },
  draws10: {
    points: 250,
    kanji: "引分名人",
  },

  /* ── A full board, kept moving ──────────────────────────────────────────
     The owner, 2026-09-14: "awards for playing 20 games at a time first time. award
     for clearing out your 20 games in 1 day (since they're moving games along)
     having 20 games for 1 week straight and making moves every day 15 day award.
     30 day award 60 120 250 500 1000 if a user is clearing out all possible games
     in a day when maxxed out they deserve credit... of course, they could be
     waiting for others, so gotta figure out a way to be fair, and also not a
     loophole". Judged from stored move times on a member's first action of a new
     day — see `fullBoard.ts` — and uncapped, since each is once a day at most.
     "1,000 the first time, then 100 a day" is paid as a Clean Sweep every day
     and First Clean Sweep once on top of the first, so the first day comes to
     1,000 and a re-judged day can never pay the first-time amount twice. */

  fullHouse: {
    points: 500,
    kanji: "満卓",
  },
  cleanSweepFirst: {
    points: 900,
    kanji: "初一掃",
  },
  cleanSweep: {
    points: 100,
    kanji: "一掃",
  },
  fullHouseCombo7: {
    points: 1000,
    kanji: "七連満卓",
  },
  fullHouseCombo15: {
    points: 2000,
    kanji: "十五連満卓",
  },
  fullHouseCombo30: {
    points: 4000,
    kanji: "三十連満卓",
  },
  fullHouseCombo60: {
    points: 8000,
    kanji: "六十連満卓",
  },
  fullHouseCombo120: {
    points: 15000,
    kanji: "百二十連満卓",
  },
  fullHouseCombo250: {
    points: 30000,
    kanji: "二百五十連満卓",
  },
  fullHouseCombo500: {
    points: 60000,
    kanji: "五百連満卓",
  },
  fullHouseCombo1000: {
    points: 100000,
    kanji: "千連満卓",
  },

  /* ── The computer ladder ────────────────────────────────────────────────
     Five graded grades and two specialists. Five times a won game against a
     person, because each grade can be beaten for the first time only once and
     beating Guoshou is a real afternoon — the hard things are where the money is. */

  gradeBeaten: {
    points: 500,
    kanji: "撃破",
  },
  everyGradeBeaten: {
    points: 5000,
    kanji: "全段",
  },
  specialistBeaten: {
    points: 1000,
    kanji: "名手",
  },

  /* ── People ─────────────────────────────────────────────────────────────
     Capped and small. A buddy list is not a score, and asking for a game
     should cost nothing to be worth doing. */

  firstBuddy: {
    points: 100,
    kanji: "初友",
  },
  buddyAdded: {
    points: 25,
    kanji: "友達",
    cap: 3,
  },
  challengeSent: {
    points: 10,
    kanji: "申込",
    cap: 3,
  },
  challengeAnswered: {
    points: 25,
    kanji: "応戦",
    cap: 6,
  },
  rematchPlayed: {
    points: 25,
    kanji: "再戦",
    cap: 6,
  },
  forkPlayed: {
    points: 40,
    kanji: "分岐",
    cap: 6,
  },
  timeGiven: {
    points: 25,
    kanji: "情け",
    cap: 3,
  },
  applauseGiven: {
    points: 10,
    kanji: "拍手",
    cap: 3,
  },

  /* ── Who you are ────────────────────────────────────────────────────────
     Small, once-only, and the cheapest way to make a member's page worth
     reading. `seatClaimedElsewhere` is the site's cleverest feature and had
     nothing celebrating it. */

  nameSet: {
    points: 25,
    kanji: "名前",
  },
  countrySet: {
    points: 25,
    kanji: "国",
  },
  bioSet: {
    points: 50,
    kanji: "紹介",
  },
  wordsSet: {
    points: 50,
    kanji: "四語",
  },
  seatClaimedElsewhere: {
    points: 50,
    kanji: "着席",
  },
};


/**
 * Kinds that are priced and named, and that nothing pays yet.
 *
 * Named because a page listing the ways to earn XP reads this catalogue, and a
 * promise of 500 XP that nothing pays is the same broken promise as a count
 * with nothing behind it — UmaKuma shipped a page advertising 300 XP of game
 * awards for exactly that reason. A kind leaves this list when its ticket wires
 * it; `xp.constants.test.ts` fails if a name here is not a real type.
 *
 * XP-02 wires four: `joined`, `dailyVisit`, `gameFinished`, `gameWon`.
 */
export const XP_UNWIRED: readonly XpEventType[] = [
  /* `comeback` is priced and deliberately not paid, and it is the only one left:
     nothing on this site can read a position as losing for every variant — the
     flips, the twists and the races set `analysis: false` — and an approximation
     would pay everybody for every win. The whole refusal, with what it would take
     to do it honestly, is in `xpGame.ts`. */
  "comeback",
];

/** A game past this many moves went the distance. See `longGame`. */
export const XP_LONG_GAME_MOVES = 60;

/**
 * How close to the next level is close enough to mention.
 *
 * What one finished win pays, so the nudge a toast shows — *Next level: Pixel* —
 * is literally "one more game and you are there". Expressed in the currency of
 * the site rather than as a percentage of the level's span, because a percentage
 * is a number nobody can act on: 8% of the way to go means nothing, and one more
 * game means play one more game.
 *
 * It also stays honest at both ends of the ladder. The first rungs cost 50 to
 * 450, so 75 is a real fraction of one; the last cost tens of thousands, so there
 * the nudge appears only when it is genuinely one game away rather than for the
 * last stretch of a long climb.
 */
/**
 * WHAT ONLY A PERSON CAN EARN.
 *
 * The owner, settling how the computer players stand on the ladder: they earn from
 * their games like anyone, and "people will have to earn XP through other
 * means which the Robots don't do." So the split is stated rather than left to
 * fall out of what a program happens never to trigger: every award here is
 * for an act a program never performs — arriving, signing in, keeping a
 * streak of days, having a buddy, asking for or answering a game, giving
 * time, applauding, filling in a profile, claiming a seat elsewhere. `awardXp`
 * holds these back from a member with an engine name and says why; the
 * backfill plans none of them for one. Everything not here is a fact about a
 * finished game, and a program earns it under the same rules as a person.
 *
 * Not a place to invent new people-only awards: that is the owner's to ask for.
 * `xp.coverage.test.ts` holds every type to one side of this line or the
 * other, so a new award has to be sorted the day it is priced.
 */
const XP_PEOPLE_ONLY_ALWAYS: readonly XpEventType[] = [
  XP_EVENTS.joined,
  XP_EVENTS.dailyVisit,
  XP_EVENTS.dayStreak7,
  XP_EVENTS.dayStreak30,
  XP_EVENTS.dayStreak100,
  XP_EVENTS.dayStreak365,
  XP_EVENTS.backFromAway,
  /* Anniversaries ride the first visit of a day, which a program never makes. */
  XP_EVENTS.yearHere,
  XP_EVENTS.yearsHere5,
  XP_EVENTS.yearsHere10,
  XP_EVENTS.firstBuddy,
  XP_EVENTS.buddyAdded,
  XP_EVENTS.wonVsBuddy,
  XP_EVENTS.challengeSent,
  XP_EVENTS.challengeAnswered,
  XP_EVENTS.rematchPlayed,
  XP_EVENTS.forkPlayed,
  XP_EVENTS.timeGiven,
  XP_EVENTS.applauseGiven,
  XP_EVENTS.nameSet,
  XP_EVENTS.countrySet,
  XP_EVENTS.bioSet,
  XP_EVENTS.wordsSet,
  XP_EVENTS.seatClaimedElsewhere,
];

/** The full-board awards, together, for the one decision below and the gate that checks it. */
export const XP_FULL_BOARD_TYPES: readonly XpEventType[] = [
  XP_EVENTS.fullHouse,
  XP_EVENTS.cleanSweepFirst,
  XP_EVENTS.cleanSweep,
  XP_EVENTS.fullHouseCombo7,
  XP_EVENTS.fullHouseCombo15,
  XP_EVENTS.fullHouseCombo30,
  XP_EVENTS.fullHouseCombo60,
  XP_EVENTS.fullHouseCombo120,
  XP_EVENTS.fullHouseCombo250,
  XP_EVENTS.fullHouseCombo500,
  XP_EVENTS.fullHouseCombo1000,
];

/**
 * WHETHER THE FULL-BOARD AWARDS ARE FOR PEOPLE ONLY. THE OWNER'S TO DECIDE, AND
 * DECIDED HERE IN ONE LINE.
 *
 * Asked of him on 2026-09-14 and not yet answered. Until he does, they are what
 * every other award about games is — a fact about play that a program earns
 * too — since AGENTS.md says a people-only award is the owner's to ask for, not ours
 * to add. A program can hold a full board: the active-game limit does not apply
 * to one. `xp.coverage.test.ts` checks both answers.
 */
export const XP_FULL_BOARD_PEOPLE_ONLY = false;

/** The people-only set, with the full-board awards in it or not. Exported so both answers can be tested. */
export function xpPeopleOnlyWith(fullBoardPeopleOnly: boolean): ReadonlySet<XpEventType> {
  return new Set<XpEventType>([...XP_PEOPLE_ONLY_ALWAYS, ...(fullBoardPeopleOnly ? XP_FULL_BOARD_TYPES : [])]);
}

export const XP_PEOPLE_ONLY: ReadonlySet<XpEventType> = xpPeopleOnlyWith(XP_FULL_BOARD_PEOPLE_ONLY);

/** Whether this award may reach a member with an engine name. */
export function earnableByProgram(type: XpEventType): boolean {
  return !XP_PEOPLE_ONLY.has(type);
}

export const XP_ONE_MORE_GAME =
  XP_EVENT_SPECS.gameFinished.points + XP_EVENT_SPECS.gameWon.points;

/** Consecutive wins that earn a milestone, longest last. */
export const XP_WIN_STREAK_MILESTONES: readonly { wins: number; type: XpEventType }[] = [
  { wins: 3, type: XP_EVENTS.winStreak3 },
  { wins: 5, type: XP_EVENTS.winStreak5 },
  { wins: 10, type: XP_EVENTS.winStreak10 },
];

/**
 * YEARS: ON ITSUTSU, AND ON ANOTHER SITE, PRICED ONCE.
 *
 * The same three awards pay a member's anniversaries here and a kept record's
 * years on another site, so the amounts are the `yearHere`, `yearsHere5` and
 * `yearsHere10` rows above and nothing restates them. `needGames` is the
 * fairness guard the owner approved: years somewhere count only with at least a
 * hundred games played there, so joining and leaving pays nothing.
 */
export const XP_YEAR_AWARDS = {
  year: XP_EVENTS.yearHere,
  milestones: [
    { years: 5, type: XP_EVENTS.yearsHere5 },
    { years: 10, type: XP_EVENTS.yearsHere10 },
  ],
  needGames: 100,
} as const;

/**
 * Whole years from one calendar day to another: anniversaries actually reached.
 *
 * Day keys (`YYYY-MM-DD`), because an anniversary is a day in somebody's own
 * calendar and a kept record's dates are days. NULL when it cannot be measured —
 * a missing day, a string that is not one, or an end before its start. Not
 * nought: nought years is a real answer and a record with no dates has not said
 * it. A rule that cannot measure must not fire.
 */
export function wholeYearsBetween(from: string | undefined, to: string | undefined): number | null {
  const parts = (value: string | undefined) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
    if (match === null) return null;
    const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
    return m < 1 || m > 12 || d < 1 || d > 31 ? null : { y, m, d };
  };
  const start = parts(from);
  const end = parts(to);
  if (start === null || end === null) return null;
  const beforeAnniversary = end.m < start.m || (end.m === start.m && end.d < start.d);
  const years = end.y - start.y - (beforeAnniversary ? 1 : 0);
  return years < 0 ? null : years;
}

/**
 * Results at one game that earn a milestone: wins, losses and draws, each
 * counted per game and per member, smallest first.
 *
 * One table for the live award, the replay and the import alike, so the three
 * cannot disagree about where a milestone falls or what it is called.
 */
export const XP_RESULT_MILESTONES: readonly { outcome: StreakOutcome; count: number; type: XpEventType }[] = [
  { outcome: "win", count: 10, type: XP_EVENTS.wins10 },
  { outcome: "win", count: 100, type: XP_EVENTS.wins100 },
  { outcome: "win", count: 250, type: XP_EVENTS.wins250 },
  { outcome: "win", count: 500, type: XP_EVENTS.wins500 },
  { outcome: "win", count: 1000, type: XP_EVENTS.wins1000 },
  { outcome: "loss", count: 10, type: XP_EVENTS.losses10 },
  { outcome: "loss", count: 50, type: XP_EVENTS.losses50 },
  { outcome: "loss", count: 100, type: XP_EVENTS.losses100 },
  { outcome: "loss", count: 250, type: XP_EVENTS.losses250 },
  { outcome: "loss", count: 500, type: XP_EVENTS.losses500 },
  { outcome: "loss", count: 1000, type: XP_EVENTS.losses1000 },
  { outcome: "draw", count: 10, type: XP_EVENTS.draws10 },
];

/**
 * The milestone a result has just reached at one game, or null.
 *
 * EXACTLY, not at-least, for `winStreakMilestoneFor`'s reason: the hundred and
 * first win asks for nothing rather than asking for the hundredth's award and
 * leaning on the index to refuse it. A milestone a live game missed — a failed
 * read, a game decided before this shipped — is paid by the backfill's replay,
 * which counts every decided game in order and is idempotent.
 */
export function resultMilestoneFor(outcome: StreakOutcome, count: number): XpEventType | null {
  return XP_RESULT_MILESTONES.find((one) => one.outcome === outcome && one.count === count)?.type ?? null;
}

/**
 * A FULL BOARD: how many games, how long a wait, and how far back a first
 * action of a new day judges. See `fullBoard.ts` for what each means.
 */
export const XP_FULL_BOARD_GAMES = 20;
/** More than this long on the member's own turn, at a day's end, and the day was not kept up. */
export const XP_KEPT_UP_HOURS = 24;
/**
 * How many days back a member's first action of a new day judges. A day that
 * could qualify has the member's moves in it, and a move is an action, so a
 * qualifying day is always judged by the next action after it — this only
 * bounds the read for somebody coming back after a long absence, whose days away
 * cannot qualify anyway.
 */
export const XP_FULL_BOARD_LOOKBACK_DAYS = 31;
/** Longest run a combo is counted over: the top milestone. */
export const XP_FULL_BOARD_RUN_MAX = 1000;

/** Clean Sweeps in a row that earn a Full House combo, shortest first. */
export const XP_FULL_HOUSE_COMBOS: readonly { days: number; type: XpEventType }[] = [
  { days: 7, type: XP_EVENTS.fullHouseCombo7 },
  { days: 15, type: XP_EVENTS.fullHouseCombo15 },
  { days: 30, type: XP_EVENTS.fullHouseCombo30 },
  { days: 60, type: XP_EVENTS.fullHouseCombo60 },
  { days: 120, type: XP_EVENTS.fullHouseCombo120 },
  { days: 250, type: XP_EVENTS.fullHouseCombo250 },
  { days: 500, type: XP_EVENTS.fullHouseCombo500 },
  { days: 1000, type: XP_EVENTS.fullHouseCombo1000 },
];

/** The combo a run of exactly this many Clean Sweeps has just reached, or null. Exactly, as a day streak is. */
export function fullHouseComboFor(days: number): XpEventType | null {
  return XP_FULL_HOUSE_COMBOS.find((combo) => combo.days === days)?.type ?? null;
}

/** Consecutive days that earn a milestone, longest last. */
export const XP_DAY_STREAK_MILESTONES: readonly { days: number; type: XpEventType }[] = [
  { days: 7, type: XP_EVENTS.dayStreak7 },
  { days: 30, type: XP_EVENTS.dayStreak30 },
  { days: 100, type: XP_EVENTS.dayStreak100 },
  { days: 365, type: XP_EVENTS.dayStreak365 },
];

/**
 * The milestone a run of exactly this length has just reached, or null.
 *
 * Exactly, not at-least: a run of eleven wins has already been paid for ten,
 * and the unique index would refuse it anyway — but leaning on the index to
 * refuse what the rule should never have asked for is how a cap ends up being
 * the only thing keeping an economy honest.
 */
export function winStreakMilestoneFor(wins: number): XpEventType | null {
  return XP_WIN_STREAK_MILESTONES.find((milestone) => milestone.wins === wins)?.type ?? null;
}

/** The same, for a run of days. */
export function dayStreakMilestoneFor(days: number): XpEventType | null {
  return XP_DAY_STREAK_MILESTONES.find((milestone) => milestone.days === days)?.type ?? null;
}

/** What one award of this kind is worth. */
export function xpPointsFor(type: XpEventType): number {
  return XP_EVENT_SPECS[type].points;
}
