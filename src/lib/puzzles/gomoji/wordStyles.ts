/**
 * HOW A GOMOJI GRID IS DRAWN, chosen by the player and kept on the account
 * (`wordStyle` in the preferences registry).
 *
 * Letters sit inside Gomoku pebbles or Othello tiles, on a board that matches,
 * which makes the word game our own; the reader chooses among three styles:
 * Othello, Gomoku and Tiles.
 *
 *  - REVERSI: a disc filling each square, on the wood, ruled as a Reversi
 *    board is. The default, as the one he settled on.
 *  - GOMOKU: a stone on each crossing, the lines running between them.
 *  - TILES: a square letter tile in each cell, as the game was first drawn.
 *
 * Named Reversi, as this site names the game, not Othello, a trademark. A member
 * who chose the old key reads the fallback, which is the same style.
 *
 * Only the drawing changes. The letters, the marks and what they say are the
 * same in every style, and each stone says its mark in words (`aria-label`).
 */
export const WORD_STYLE_LIST = ["reversi", "gomoku", "tiles"] as const;
export type WordStyle = (typeof WORD_STYLE_LIST)[number];

export const WORD_STYLES = { reversi: "reversi", gomoku: "gomoku", tiles: "tiles" } as const satisfies Record<WordStyle, WordStyle>;

export const WORD_STYLE_DISPLAY: Record<WordStyle, { label: string; blurb: string }> = {
  reversi: { label: "Reversi", blurb: "Letters sit in the squares of a Reversi board." },
  gomoku: { label: "Gomoku", blurb: "Letters sit on the crossings of a Gomoku board." },
  tiles: { label: "Tiles", blurb: "Letters sit on plain white tiles inside the board." },
};
