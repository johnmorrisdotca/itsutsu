import type { SeatColours } from "@/lib/pieces/seatColours";
import type { Handicap, HeadStart } from "@/lib/gomoku/gomoku.types";
import type { Cursor, SortDirection } from "@/lib/api/paging.types";
import type { GameSortField } from "./gameHistory.sort";
import type { NameTag } from "@/lib/xp/nameTag.types";
import type {
  GAME_OUTCOME_FILTERS,
  GAME_OUTCOMES,
  GAME_POOL_FILTERS,
  GAME_RATED_FILTERS,
  GAME_IP_FILTERS,
  GAME_VERDICT_FILTERS,
  GAME_VERDICTS,
  GAME_RESULT_FILTERS,
  GAME_RESULTS,
  GAME_SIZE_FILTERS,
  GAME_VARIANT_FILTERS,
} from "./gameHistory.constants";

export type GameResult = (typeof GAME_RESULTS)[number];
/** The record's sortable columns, declared once in `GAME_SORT_SPEC`. */
export type GameSortBy = GameSortField;
export type GameSortDir = SortDirection;
export type GameResultFilter = (typeof GAME_RESULT_FILTERS)[number];
export type GameOutcome = (typeof GAME_OUTCOMES)[number];
export type GameOutcomeFilter = (typeof GAME_OUTCOME_FILTERS)[number];
export type GamePoolFilter = (typeof GAME_POOL_FILTERS)[number];
export type GameVerdict = (typeof GAME_VERDICTS)[number];
export type GameVerdictFilter = (typeof GAME_VERDICT_FILTERS)[number];
export type GameRatedFilter = (typeof GAME_RATED_FILTERS)[number];
export type GameIpFilter = (typeof GAME_IP_FILTERS)[number];
export type GameVariantFilter = (typeof GAME_VARIANT_FILTERS)[number];
export type GameSizeFilter = (typeof GAME_SIZE_FILTERS)[number];

/** Two members, by id: `member` is whose side an outcome is read from. */
export type GamePair = { member: string; against: string };

/** A parsed, validated listing request. Nulls mean "no filter". */
export type GameHistoryQuery = {
  /**
   * Which offset page, for the `Pager` — which works with no JavaScript and
   * stays. Ignored entirely when a `cursor` is present: the two are different
   * ways of saying where to start, and honouring both at once would be two
   * answers to one question.
   */
  page: number;
  pageSize: number;
  /**
   * Where the last page ended, for live scrolling. Null for the first page.
   *
   * A cursor and a page number are not interchangeable and the difference is
   * the point: a page number is a promise about a list that has not changed,
   * and this site inserts a finished game at the top of the record every few
   * hours. See the head of `paging.cursor.ts`.
   */
  cursor: Cursor | null;
  sortBy: GameSortBy;
  sortDir: GameSortDir;
  /**
   * Whether the READER asked for this order or it is the record's own default.
   *
   * Not decoration: it decides which way a heading's next press goes. /history
   * is sorted by date descending without anybody asking, so treating that as
   * "already sorted by date" would answer the first press on that heading with
   * ascending — showing the oldest games to somebody who just asked for the
   * newest. "Nobody asked" and "somebody asked for exactly this" are two
   * states, and a boolean is how they stop looking alike.
   */
  sortAsked: boolean;
  search: string | null;
  player: string | null;
  /**
   * Whose games, BY MEMBER ID — the same narrowing as `player`, asked without
   * putting anybody's name in an address.
   *
   * The 0.133.0 rule is that a URL carries a member's id and never a typed
   * name: the screen shows "Sakura S." and an address built from the name put a
   * twelve-year-old's surname in the markup of every page that counted her
   * games. `playerPath` was fixed then; `gamesHref` — the OTHER builder that
   * puts a person in a URL — went on writing `?player=<whole name>` behind
   * every count on her own page.
   *
   * It resolves to a NAME before any query runs, and that is what keeps the
   * promise rather than a detail of it. A record is counted on a `Player` row
   * keyed by the FOLDED NAME, so "this member's games" and "the games played
   * under this member's name" are not the same set — narrowing by the id alone
   * would open a SHORTER list than the count it came from, which is the same
   * fault as a longer one. See `nameForMember`.
   */
  member: string | null;
  /**
   * The OTHER member of a pair, by id: `?member=<A>&against=<B>` is the games
   * between A and B and nobody else — the owner's rivalry, as a list.
   *
   * It needs `member`. "Games against B" with nobody named on the other side
   * is just B's games, and that already has an address; without a member it is
   * not applied, the way an outcome without a player is not.
   */
  against: string | null;
  /**
   * The pair both ids name, once `resolveMember` has found that each belongs to
   * somebody. Null straight out of the parser, and null for a pair that could
   * not be read.
   *
   * THE WHERE-CLAUSE NARROWS TO A PAIR ONLY THROUGH THIS, never through
   * `against`, so an id that names nobody cannot narrow anything by accident —
   * and a pair is read by member id on BOTH seats, exactly as the rivalry
   * scoreboard counts it (`pairWhere`), so the count and the list are one set.
   */
  between: GamePair | null;
  result: GameResultFilter;
  /** How the games went for `player`. Read against that name, and ignored without one. */
  outcome: GameOutcomeFilter;
  /** Which ladder the game belongs to, read from who was sitting in the seats. */
  pool: GamePoolFilter;
  /** Whether the game moved a rating. */
  rated: GameRatedFilter;
  /** Whether the game paid `player` IP: the games an IP figure counted. */
  ip: GameIpFilter;
  /**
   * "2026-09": the games FINISHED in that month (`lastMoveAt`), as a monthly
   * board counts them. Not `from`, which reads when a game was set up.
   */
  month: string | null;
  /** "2026-09-21": the games finished in the week starting that Monday, UTC, as a weekly board counts them. */
  week: string | null;
  /** What `player` thought of their own play. Read against that name, and ignored without one. */
  verdict: GameVerdictFilter;
  variant: GameVariantFilter;
  size: number | null;
  from: Date | null;
  to: Date | null;
};

/** Everything a listing row shows, without loading the move list. */
export type GameLifecycle = "active" | "finished";

export type GameSummary = {
  id: string;
  playedAt: string;
  status: GameLifecycle;
  /**
   * The names to SHOW, resolved through the seats' member ids by `toSummary`, so
   * a game played before somebody renamed still names them the way they are
   * named now. A seat with no account behind it keeps exactly what was stored.
   */
  blackName: string;
  whiteName: string;
  /**
   * The flag, badge and level beside each seat's name (`nameTagsOf`), where the
   * read that made this summary asked for them — the record's pages do, so a
   * name there reads as on every other list. Absent for a seat with no member.
   */
  blackTag?: NameTag;
  whiteTag?: NameTag;
  /**
   * The colour each seat chose for its pieces, shared by both players and
   * anyone watching; a seat absent from it keeps the reader's own stones.
   */
  colours: SeatColours;
  /**
   * The names as they were PLAYED, straight off the row.
   *
   * Not the same question as the two above, and the difference is the whole
   * point: identity is an id, and a rating is a name it was earned under.
   * Anything reasoning about the RATING reads these — `ratingRefusal` asks
   * whether one person held both seats, and it has to ask about the names the
   * ladder was keyed by. Anything a reader looks at reads the two above.
   */
  playedAs: { black: string; white: string };
  size: number;
  winLength: number;
  variant: string;
  obstacles: string;
  opener: string;
  opening: string;
  /** The handicap the game was played under; `stone` is null for none. */
  handicap: Handicap;
  /** The head start it was played with, read from the same column; `stone` is null for none. */
  headStart: HeadStart;
  /** The random seed, for the variants that scatter squares or draw pieces. */
  seed: number;
  /** Per-move time limit in milliseconds, or null for none. Shared games only. */
  moveTimeMs: number | null;
  /** What a missed deadline costs: "turn" or "game". */
  timeoutPenalty: string;
  /** When the last move landed, as an ISO string, or null before the first. */
  lastMoveAt: string | null;
  /** Consecutive forfeits each colour has run up. */
  forfeits: { black: number; white: number };
  /** Whether a seat may give the game up. */
  allowResign: boolean;
  /** The length the game was played under, see DrawLimit. */
  drawLimit: string;
  /** "move" or "game": whether the limit is per move or a budget for the whole game. */
  clockMode: string;
  /** Time each side has left under the whole-game clock; null under the per-move clock. */
  blackTimeMs: number | null;
  whiteTimeMs: number | null;
  /** When the colour to move must have moved by, as the server set it. */
  deadlineAt: string | null;
  /** Courtesy time given for the current move. */
  extraMs: number;
  /** Whether the result moves ratings. */
  rated: boolean;
  /** How far each seat's rating at this game moved when it was decided; null where none moved or it was never recorded. */
  blackRatingChange: number | null;
  whiteRatingChange: number | null;
  /** The IP (Itsutsu Points) each seat won by this game (`payGameIp`); null until it is priced. */
  blackPoints: number | null;
  whitePoints: number | null;
  /** A seat anyone may take, while it waits; null otherwise. */
  openSeat: string | null;
  /**
   * THE OFFER, WHEN THIS GAME IS ONE — see the schema's note on `offeredAt`.
   *
   * A game proposed to a person: one seat is the offerer's and the other is
   * not yet anybody's. `offeredToMemberId` is who was asked, and the board
   * reads it to know which of the two people is looking at it. All four are
   * null on every game nobody was asked to play, and on every accepted one:
   * accepting clears the offer, so an accepted game reads exactly as a bound
   * game always did.
   */
  offeredToMemberId: string | null;
  offeredAt: string | null;
  /** When the offeree said no, or the offerer took it back. Never both. */
  declinedAt: string | null;
  withdrawnAt: string | null;
  /** The member holding each seat, when an account holds it rather than a link. */
  blackMemberId: string | null;
  whiteMemberId: string | null;
  result: GameResult;
  winner: string | null;
  moveCount: number;
  durationMs: number | null;
};

export type GameMove = {
  number: number;
  row: number;
  col: number;
  stone: string;
  kind: string;
  /** When the move landed, as an ISO string. Moves recorded before this column existed all carry the moment it was added. */
  createdAt: string;
  /** Where a sliding piece came from, on `move` kinds. */
  from?: { row: number; col: number };
  /** The quarter turn that finished the move, in the twist games. */
  twist?: { quadrant: number; clockwise: boolean };
  /** The cells a piece covered, with their colours, in the piece games. */
  cells?: { row: number; col: number; stone: "black" | "white" }[];
};

/** An emoji one player sent the other, as the shared game page shows it. */
export type GameReaction = {
  id: string;
  stone: string;
  emoji: string;
  /** A short message sent with it, or null. */
  text: string | null;
  moveNumber: number | null;
  createdAt: string;
};

/**
 * Which seats' players are on the site right now: each seat's member seen
 * within `PRESENT_WITHIN_MS`. False for a seat with no member behind it and for
 * a computer player — see `gameVersion.ts`, which reads it.
 */
export type SeatsHere = { black: boolean; white: boolean };

export type GameDetail = GameSummary & {
  moves: GameMove[];
  /** The most recent reactions, newest last. */
  reactions: GameReaction[];
  /**
   * Which seats' players are here, on the answer a live board polls
   * (`GET /api/games/[id]`) and nowhere else. ABSENT rather than both-false
   * where nothing has asked: a page's first render and a move's own answer do
   * not say, and a board that has not been told keeps what it last knew.
   */
  here?: SeatsHere;
};

/** The envelope every paged endpoint returns. */
export type Pagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type GameHistoryPage = {
  pagination: Pagination;
  /**
   * Where this page ended, for the reader who scrolls past it — null when it
   * was the last.
   *
   * Beside `pagination` rather than instead of it, because the two serve two
   * readers. Somebody with no JavaScript gets the `Pager`, which needs to know
   * it is page 3 of 12; somebody scrolling gets this, which needs to know which
   * row to carry on after. Offsets cannot do the second honestly — a game
   * finishing mid-read repeats a row or hides one — and a cursor cannot do the
   * first at all, because "how many pages" is not a question a position in a
   * list can answer. So both are here, and the page shows one or the other,
   * never both at once.
   */
  next: Cursor | null;
  items: GameSummary[];
  /** Counts across the whole filtered set, for filter chips that show totals. */
  facets: {
    byResult: Record<GameResult, number>;
    bySize: Record<string, number>;
  };
};

export type GameMovesPage = {
  pagination: Pagination;
  items: GameMove[];
};

/** One row of the player-name autocomplete. */
export type PlayerSuggestion = {
  name: string;
  games: number;
};
