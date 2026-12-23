
import type { PictureSize } from "./games.types";

/*
 * THE PICTURES ON THIS SITE COME IN THREE SIZES, AND ONLY THREE.
 *
 * Two, at first — regular and large — and then the owner, looking at a table whose
 * rows had grown to seventy pixels to hold a picture each: "Tables keep small
 * pictures". So SMALL is the size for a table, a ledger and a row in a list,
 * written as HALF of regular, the way large is written as twice it, so none of
 * the three is a number of its own. Regular stays on the set-up page's tiles,
 * on /games and a family's cards and at the head of a game's page; large stays
 * on the doorstep. `gamePictures.coverage.test.ts` says which surface takes
 * which.
 *
 * The owner, 2026-09-15, on the set-up page, where the family tiles, the game chips
 * and the board tiles were three different sizes: he liked the board tile —
 * the 8×8 "Eight" — and asked for "one regular size everywhere", with the big
 * board on the page before a game kept as the large one, "exactly DOUBLE the
 * regular size, for symmetry". From multiple icon sizes to exactly two.
 *
 * There were eight. A game's picture was 20, 24, 40 or 48 by where it sat, a
 * family's 56, an opening's 44, an opponent's stone 36, a board block 70 and
 * the doorstep's board 112. Each was a sound local answer, and together they
 * were the thing the owner saw.
 *
 * REGULAR IS THE BOARD TILE'S 70px, read from the code rather than guessed: it
 * was `BOARD_MARK_PX`, the 48px mark plus the 16px size line and 6px gap the
 * lone block went without. LARGE IS WRITTEN AS TWICE REGULAR, never as a second
 * number, so the two cannot come apart.
 *
 * Every picture component — `GameThumb`, `FamilyMark`, `BoardSizeMark`,
 * `OpeningMark`, the opponent's `SeatMark` and the rated tiles' icons — takes
 * `size: "small" | "regular" | "large"` and reads its side from here through
 * `pictureBox`. `gamePictures.coverage.test.ts` refuses any other size.
 */
export const REGULAR_PICTURE_PX = 70;

export const PICTURE_PX = {
  small: REGULAR_PICTURE_PX / 2,
  regular: REGULAR_PICTURE_PX,
  large: REGULAR_PICTURE_PX * 2,
} as const satisfies Record<PictureSize, number>;

/*
 * The figures strip under a game on /games (`GameStats.tsx`).
 *
 * Each figure is a small shaded chip rather than a run of text with dots
 * between, because a strip that wraps on a phone puts a dot at the start of a
 * line, and a chip wraps whole. `bg-shade` is a token with a light and a dark
 * value, so the chips read in both themes without a second class.
 */
// Each name below is a utility in globals.css that holds the classes the old constant spelled out.
export const STAT_CHIP = "stat-chip";
/** The row of chips under a game. */
export const STAT_STRIP = "stat-strip";
/** The small capital label in a chip — TOP PLAYER, MOST CROWNS. */
export const STAT_LABEL = "text-[0.62rem] font-semibold tracking-[0.12em] text-muted uppercase";
/** Which ladder a top player tops, as a tag after their record. */
export const STAT_POOL_TAG = "rounded-full border border-rule px-1.5 text-[0.62rem] leading-4 text-muted";
/** 首, the mark of a first place, in the vermilion-adjacent ochre the site uses for a highlight. */
export const CROWN_MARK = "font-mincho text-ochre";
/** A link inside a strip: above the card's stretched face, which is the game. */
export const STAT_LINK = "stat-link";

/** The A–Z bar over the card view. */
export const CARD_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/** A quiet text link in a row of them, as the plain list uses. */
export const CATALOGUE_LINK_CLASS = "catalogue-link";

/** A game's card on the Cards tab: the panel, the stretched card and its row layout. */
export const GAME_CARD_CLASS = "group/card game-card";

/** A game's row on the List tab: its picture and name beside what it is. */
export const LIST_ROW_CLASS = "list-row";

/** A game's Japanese name after its English one. */
export const NAME_KANJI_CLASS = "name-kanji";

/** The frame of a game's small picture. */
export const THUMB_FRAME_CLASS = "thumb-frame";

/*
 * ONE RIGHT-HAND COLUMN AND ONE LARGE PICTURE, on a game's page, its rules page
 * and a puzzle's page. The owner, 2026-09-25: the rules page's picture was larger
 * than the game page's, the game page's right column was narrower than it, and
 * "the LHS and RHS dimensions are different. they should be EQUAL." The column
 * is one width everywhere; the picture is one size, the inside width of a panel
 * in that column, so it fits there as well as beside the heading.
 */
export const GAME_SIDE_COLUMN = "lg:w-72 lg:shrink-0";
export const GAME_PICTURE_BOX = "w-full sm:w-64 sm:shrink-0";
