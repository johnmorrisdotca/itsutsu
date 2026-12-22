/*
 * The look of a Kumimoji: letter tiles on a table, and the tray of the hand.
 *
 * A tile is the Gomoji Tiles style's white tile (`WORD_TILE_TYPED`) — ink
 * letter, a rim a shade darker — sized by the view rather than by a grid, so
 * its letter is set in pixels from the tile's side (`tileLetterPx`).
 */

/**
 * A tile, on the table or in the hand: white in both themes, so it carries
 * the light theme's inks (`surface-light`, globals.css) and its letter, its
 * corner forms, its rim and the misspelt wash read the same by night.
 */
export const TILE =
  "surface-light flex items-center justify-center rounded-[14%] border-2 border-ink-soft/70 bg-white font-bold uppercase leading-none text-ink shadow-[0_1px_2px_rgba(0,0,0,0.35)] select-none";

/** A tile in a line that is not a word: red rim and a red wash, never colour alone — the line under the table names the word. */
export const TILE_MISSPELT = "border-shu bg-shu-soft text-shu";

/** A tile not joined to the rest: dashed, as though set down to one side. */
export const TILE_APART = "border-dashed opacity-80";

/** The tile chosen to move, in the hand or on the table: a ring round it, in the page's moss (`--page-moss`), since it stands on the tray and not on the tile. */
export const TILE_CHOSEN = "ring-4 ring-(--page-moss) ring-offset-1 ring-offset-transparent";

/** The table tile a typed letter goes after: an outline round it, in the page's moss for the same reason. */
export const TILE_TYPING = "outline-2 outline-offset-1 outline-(--page-moss)";

/** Two taps on one table tile inside this many milliseconds send it back to the hand. */
export const DOUBLE_TAP_MS = 350;

/** The key that sorts the hand: not a letter, since a letter lays its tile. */
export const SORT_KEY = "/";

/** The letter's size on a tile of this side. */
export function tileLetterPx(side: number): number {
  return Math.round(side * 0.56);
}

/**
 * The table's height: on a phone, the screen less the tray under it and the
 * clock over it, so the three fit together once the play is brought into view
 * (`bringTableIntoView`); on a desk, as tall as leaves the tray room under
 * it, and never taller than a comfortable board.
 */
export const TABLE_BOX = "relative h-[calc(100dvh-18rem)] min-h-72 w-full touch-none overflow-hidden rounded-xl select-none sm:h-[min(34rem,calc(100dvh-16rem))] sm:min-h-80";

/** A table nobody presses — a finished grid, the set-up preview — in a square box of its own. */
export const TILE_PICTURE_BOX = "relative aspect-square w-full overflow-hidden rounded-xl";

/** An empty square on the table, a press waiting for a tile: the board's own ruling shows it, so nothing is drawn in it. */
export const TABLE_SQUARE = "absolute flex items-center justify-center outline-none focus-visible:bg-moss-soft/50";

/**
 * THE BOARD UNDER THE TILES, ruled to the edge of the box at every pan and
 * zoom. The owner, 2026-09-26, on a table zoomed out past the tiles: "we want the
 * board to grow… we shouldn't see the white part in the background." So the
 * board's colour is the whole box, and its lines are one layer over it,
 * repeated a tile apart and moved with the view (`tableRuling`).
 */
export const TABLE_RULING = "pointer-events-none absolute inset-0";

/** The pad beside Fit: up, down, left, right, zoom in and out, a fingertip each and small enough for a phone's corner. */
export const TABLE_PAD = "absolute top-14 right-2 z-10 grid grid-cols-3 gap-1";
export const TABLE_PAD_KEY =
  "flex size-9 items-center justify-center rounded-lg border border-rule-strong/80 bg-ivory/90 text-base leading-none text-ink shadow-sm hover:bg-ivory focus-visible:ring-2 focus-visible:ring-moss focus-visible:outline-none";

/** The square a typed letter goes to. */
export const TABLE_CURSOR = "rounded-[14%] bg-moss-soft/70 ring-2 ring-inset ring-moss";

/**
 * THE HAND, a tray fixed to the bottom of a phone's screen so it is always in
 * reach while the table is panned, and under the table from a tablet up.
 */
export const TRAY =
  "fixed inset-x-0 bottom-0 z-30 flex flex-col gap-2 border-t border-rule bg-ivory/95 px-4 pt-2 pb-[max(env(safe-area-inset-bottom),0.75rem)] backdrop-blur-sm sm:static sm:z-auto sm:rounded-2xl sm:border sm:bg-ivory/60 sm:p-4";

/** Room kept under the page on a phone, so nothing sits behind the tray. */
export const TRAY_ROOM = "pb-48 sm:pb-0";

/** A tile in the hand: a fingertip each way. */
export const HAND_TILE_PX = 40;

/** Room kept under a pass-and-play turn on a phone: the tray there carries Done as well. */
export const PARTY_TRAY_ROOM = "pb-64 sm:pb-0";

/**
 * THE PASS LAYER between two turns: a graded, see-through band over the
 * lower part of the table being looked at, carrying who to pass to and their
 * press. The owner, 2026-09-28: "we don't actually have to block out the user's
 * board. We would just put it in the background, probably slightly opaque,
 * graded… but it's still visible." Nothing in the game is secret; it marks
 * that the device has changed hands.
 */
export const PARTY_PASS_LAYER =
  "pointer-events-none absolute inset-x-0 top-1/4 bottom-0 flex flex-col items-center justify-end gap-3 rounded-b-xl bg-linear-to-b from-transparent via-ivory/80 to-ivory/95 px-4 pt-10 pb-4 text-center";

/** Every player's table and hand side by side: two to a row on a phone, three from a tablet up, so the tiles stay legible in the play column. */
export const PARTY_ALL_GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3";

/** A tile of a hand shown to be looked at, not played: small, and pressed by nobody. */
export const PARTY_HAND_TILE_PX = 24;

/** A number of players on the set-up screen: eight to a row, so it is a narrow chip of its own rather than a word chip. */
export const PARTY_PLAYERS_CHIP =
  "flex min-h-11 w-full items-center justify-center rounded-xl border text-sm tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-moss enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50";

/**
 * A computer's turn in a pass-and-play game is shown one step at a time
 * (`KumimojiPartyComputer`): this long between steps, so a watcher sees each
 * word land. At most `COMPUTER_STEPS_MOST` steps and Done, so a turn takes
 * about three seconds. A fixed pause, never a poll: nothing is asked of the
 * server, and nothing runs while the tab is hidden.
 */
export const COMPUTER_PAUSE_MS = 320;

/** The mark beside a computer's name: a small robot and BOT, the site's one word for a program. */
export const COMPUTER_MARK =
  "inline-flex shrink-0 items-center gap-1 rounded-full border border-ochre/50 bg-ochre-soft px-1.5 py-0.5 text-[0.65rem] font-semibold tracking-[0.06em] text-ink uppercase";

/** The board's ruling as one image: a hairline down every tile's edge and along it, in the board's line colour. */
export const tableRuling = (line: string): string => `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px)`;
