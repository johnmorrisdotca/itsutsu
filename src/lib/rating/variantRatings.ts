import "server-only";

import { prisma } from "@/lib/prisma";
import { HIDES_TEST_MEMBERS, hiddenMemberIds, shownRatingWhere, type TestModeReader } from "@/lib/testMode/testMode";
import { xpByMemberId } from "@/lib/xp/xpOfMembers";
import { nameTagsOf, type NameTag } from "@/lib/xp/nameTagsOf";
import { LISTED_ALREADY, ipByGameOf } from "@/lib/points/ipBoards";
import { playerKey } from "./playerKey";
import { tierFor, type GameScore, type RatingTier } from "./elo";
import { POOL_COLUMNS, RATING_POOLS, standingIn, type RatingPool } from "./pools";
import { type Streak } from "./streak";

/**
 * Ratings per game, alongside the global ladder.
 *
 * The ladder on Player ranks a name against every other name whatever they
 * played, which is one list for thirty-three games. This keeps a separate Elo
 * for each variant, so being good at Notakto is a different claim from being
 * good at Renju.
 *
 * The maths is the same maths: `rateGame` from elo.ts, unchanged, applied to a
 * different pair of rows. Only shared games reach here — a game at one screen
 * is filed and never rated — so a standing is often a handful of games, and
 * `tierFor` will honestly call most of them unrated.
 */

export type VariantStanding = {
  key: string;
  name: string;
  /**
   * The member this record belongs to, or null for one with nobody behind it.
   *
   * Carried so that a link to this person can be built from their ID rather
   * than from their name. A link built from the name put a member's whole
   * surname in the markup under a screen showing only "Hanako M." — see
   * `playerPath`.
   */
  memberId: string | null;

  variant: string;
  rating: number;
  ratedGames: number;
  tier: RatingTier;
  wins: number;
  losses: number;
  draws: number;
  /**
   * The run this standing is on, in the pool it belongs to: consecutive
   * results of the same kind, most recent first, or null where there are
   * none. Read from the same row as the figures beside it, so it costs
   * nothing — see `streak.ts`.
   */
  streak: Streak | null;
  /**
   * Which ladder these figures are from.
   *
   * Carried rather than assumed, because a page showing a standing has to be
   * able to say which one it is: a rating earned against the programs is not
   * a place among people and must never be read as one. It is also what a
   * count needs to link to the games it counted.
   */
  pool: RatingPool;
};

/**
 * A standing on a game's LADDER, which is a table of people: the standing and
 * what the member behind it has earned on the site.
 *
 * `xp` is the XP column — `xpShown` of the member, read once for the whole
 * ladder by `xpByMemberId` — or null where there is nothing to print: a
 * program on the computer-pool ladder, or a name with no member behind it. A
 * player's OWN standings (`fetchVariantStandings`) stay plain `VariantStanding`
 * rows: on that table the rows are games and the person is the page.
 */
export type LadderStanding = VariantStanding & {
  xp: number | null;
  /** The flag, badge and level beside the name (`nameTagsOf`), read with the XP; null with no member behind it. */
  tag: NameTag | null;
};

type StandingRow = {
  key: string;
  name: string;
  /** Whose standing this is, so a link to them can be built from their id. */
  memberId: string | null;
  variant: string;
  rating: number;
  ratedGames: number;
  wins: number;
  losses: number;
  draws: number;
};

function toStanding(row: StandingRow, pool: RatingPool = RATING_POOLS.people): VariantStanding {
  const standing = standingIn(row as unknown as Record<string, unknown>, pool);
  return {
    key: row.key,
    name: row.name,
    memberId: row.memberId,
    variant: row.variant,
    ...standing,
    tier: tierFor(standing.ratedGames),
    pool,
  };
}

/** The score a result is worth to black, as Elo counts it. */
export function scoreForBlack(winner: "black" | "white" | null): GameScore {
  return winner === "black" ? 1 : winner === "white" ? 0 : 0.5;
}

/**
 * WHICH ROWS A GAME'S LADDER IS, AND IN WHAT ORDER: the one definition, read
 * by the ladder itself and by the news that somebody has reached the top of
 * it (`fetchLadderLeader`), so "first place" in a feed line is the row the
 * ladder draws first and never a second opinion about it.
 *
 * Tied on rating and on games played, the one who played most recently
 * stands higher, and the name settles the rest — see `fetchLeaders`. Without
 * a total order the same page shows a different fifty each time it is loaded.
 */
function ladderQuery(variant: string, pool: RatingPool, hidden: readonly string[]) {
  const columns = POOL_COLUMNS[pool];
  return {
    /*
     * Somebody with a standing in THIS pool, which is not the same as somebody
     * with a row. A row is written the first time a name finishes a game of
     * this variant in either pool, so a player who has only ever played the
     * computer at Reversi has a row whose people columns are untouched — a
     * rating of 1600 over no games at all. Listing them on the ladder of
     * people would be reading the wrong half of the row and calling it a
     * standing, which is the fault the directory had until tonight.
     */
    where: { variant, [columns.ratedGames]: { gt: 0 }, ...shownRatingWhere(hidden) } as never,
    orderBy: [
      { [columns.rating]: "desc" },
      { [columns.ratedGames]: "desc" },
      { updatedAt: "desc" },
      { key: "asc" },
    ] as never,
  };
}

/** Who stands first on one game's ladder in one pool, or null when nobody does yet. */
export async function fetchLadderLeader(variant: string, pool: RatingPool): Promise<{ key: string; memberId: string | null } | null> {
  return prisma.playerVariantRating.findFirst({ ...ladderQuery(variant, pool, await hiddenMemberIds(HIDES_TEST_MEMBERS)), select: { key: true, memberId: true } });
}

/** The leaderboard for one game: best first, unrated standings included, in the ladder's order. */
export async function fetchVariantLeaders(
  variant: string,
  limit: number,
  pool: RatingPool = RATING_POOLS.people,
  testMode: TestModeReader = HIDES_TEST_MEMBERS,
): Promise<LadderStanding[]> {
  const rows = await prisma.playerVariantRating.findMany({ ...ladderQuery(variant, pool, await hiddenMemberIds(testMode)), take: limit });
  // The XP column, in one further read over this ladder's member ids — see
  // `xpOfMembers.ts` for why it is one query and what a null means.
  const [xp, tags] = await Promise.all([xpByMemberId(rows.map((row) => row.memberId)), nameTagsOf(rows.map((row) => row.memberId))]);
  return rows.map((row) => ({
    ...toStanding(row, pool),
    xp: row.memberId === null ? null : (xp.get(row.memberId) ?? null),
    tag: row.memberId === null ? null : (tags.get(row.memberId) ?? null),
  }));
}

/**
 * Every standing one player holds, their most played game first — what a
 * player's page and the directory show under their global rating.
 */
export async function fetchVariantStandings(
  name: string,
  memberId?: string | null,
): Promise<VariantStanding[]> {
  const key = playerKey(name);
  const mine = memberId != null && memberId !== "" ? memberId : null;
  if (key === "" && mine === null) return [];
  /*
   * Every game they have actually played, said under the right heading.
   *
   * A row exists from the first finished game in EITHER pool, so reading the
   * people columns alone put a player who has only ever played the computer
   * on the ladder of people at the starting rating over no games at all.
   * Filtering that out fixed the false line and left a different fault behind:
   * the game vanished from their page entirely, and "you have never played
   * Reversi" is not true of somebody who has played it twenty times.
   *
   * So neither. A standing is shown from the pool that earned it, and says
   * which pool that was. Nothing is invented and nothing is hidden.
   */
  const rows = await prisma.playerVariantRating.findMany({
    /*
     * Standings they have actually earned, for the same reason the ladder
     * asks: a row exists from the first finished game in EITHER pool, so
     * without this a player who has only played the computer at a game is
     * shown holding a standing among people at the starting rating over no
     * games at all.
     *
     * What that leaves out is that they play this game at all, which their
     * computer-pool standing would say — a gap, and a smaller fault than a
     * figure nobody earned. It wants its own decision rather than a filter.
     */
    /*
     * Found by the member where there is one, and by the folded name where
     * there is not. A standing is keyed by the name it was earned under, and
     * that key does not move when somebody renames — so a member who changed
     * their display name lost every per-game standing off their own page. See
     * `fetchPlayerRecord`, which had the same fault for the same reason.
     */
    where: {
      ...(mine === null ? { key } : { OR: [{ memberId: mine }, ...(key === "" ? [] : [{ key }])] }),
      AND: [{ OR: [{ ratedGames: { gt: 0 } }, { computerRatedGames: { gt: 0 } }] }],
    },
    orderBy: [{ ratedGames: "desc" }, { rating: "desc" }],
  });
  /*
   * One line per STANDING rather than per row, because a row can hold two.
   * Somebody who has played both people and programs at a game has earned two
   * separate things, and merging them is the one operation these pools exist
   * to forbid — so they are two lines, and the page marks which is which.
   *
   * Filtering to standings actually earned was right and, on its own, made a
   * player who had only played programs vanish from their own record entirely.
   * That was the fix taking away a false line and leaving no line at all.
   */
  return rows.flatMap((row) => {
    const held: VariantStanding[] = [];
    if (row.ratedGames > 0) held.push(toStanding(row, RATING_POOLS.people));
    if (row.computerRatedGames > 0) held.push(toStanding(row, RATING_POOLS.computer));
    return held;
  });
}

/** One game's standing at a glance: who leads it, and how much play is behind that. */
export type VariantChampion = {
  variant: string;
  /** The standing at the top, with the XP column's figure once `fetchChampions` has read it. */
  leader: LadderStanding;
  /** Names with a standing in this game. */
  players: number;
  /** Rated games played under it. A game moves two standings, so it is counted once here. */
  games: number;
  /** The IP the leader has won at this game, once `fetchChampions` has read it; null with no member behind the name. */
  ip: number | null;
};

/**
 * The champion of every game that has one, from every standing best first.
 * Pure, so the picking is testable without a database: the first standing
 * seen for a variant leads it, and every later one only adds to the tallies.
 */
export function championsOf(standings: readonly VariantStanding[]): Map<string, VariantChampion> {
  const champions = new Map<string, VariantChampion>();
  for (const standing of standings) {
    const entry = champions.get(standing.variant);
    if (entry === undefined) {
      // `xp: null` until `fetchChampions` reads it: a standing alone cannot know it.
      champions.set(standing.variant, {
        variant: standing.variant,
        leader: { ...standing, xp: null, tag: null },
        players: 1,
        games: standing.ratedGames,
        ip: null,
      });
    } else {
      entry.players += 1;
      entry.games += standing.ratedGames;
    }
  }
  for (const entry of champions.values()) entry.games = Math.round(entry.games / 2);
  return champions;
}

/**
 * The best-rated player at every game, keyed by variant. A variant nobody
 * has played rated is simply absent. This reads every standing, which is
 * members times games at most — small for a club, and one query.
 */
export async function fetchChampions(testMode: TestModeReader = HIDES_TEST_MEMBERS): Promise<Map<string, VariantChampion>> {
  const rows = await prisma.playerVariantRating.findMany({
    // The comment above says a variant nobody has played rated is simply
    // absent, and until this line that was a description of what was meant
    // rather than of what happened: every row counted, including the ones
    // whose only games were against a program. A game whose "champion" never
    // beat a person is not a champion, and the players and games tallies
    // beside the name counted the same rows.
    where: { ratedGames: { gt: 0 }, ...shownRatingWhere(await hiddenMemberIds(testMode)) },
    orderBy: [{ rating: "desc" }, { ratedGames: "desc" }],
  });
  const champions = championsOf(rows.map((row) => toStanding(row)));
  /*
   * The champions' XP, in one read over the forty-odd leaders' member ids — a
   * champion is a person with a rating on a stats table, and the owner asked for XP
   * after the rating on every one of those. Null stays null for a name with no
   * member behind it; `xpShown` answers null for a program.
   */
  const leaders = [...champions.values()].map((one) => one.leader.memberId);
  // And what each has won at the game they lead, for the IP column after XP: one grouped query.
  const [xp, ip, tags] = await Promise.all([
    xpByMemberId(leaders),
    ipByGameOf(leaders.flatMap((id) => (id === null ? [] : [id])), LISTED_ALREADY),
    nameTagsOf(leaders),
  ]);
  for (const champion of champions.values()) {
    const { memberId } = champion.leader;
    champion.leader.xp = memberId === null ? null : (xp.get(memberId) ?? null);
    champion.ip = memberId === null ? null : (ip.get(memberId)?.get(champion.variant) ?? 0);
    champion.leader.tag = memberId === null ? null : (tags.get(memberId) ?? null);
  }
  return champions;
}
