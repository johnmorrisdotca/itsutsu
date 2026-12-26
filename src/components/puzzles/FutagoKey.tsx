import { translatorFor } from "@/lib/i18n/translations";
import type { Say } from "@/lib/i18n/messages.types";
import { DEFAULT_LOCALE } from "@/lib/i18n/i18n.constants";
import { colonOf, semicolonOf } from "@/lib/puzzles/puzzleText";

/*
 * The split key's look, kept here rather than in `puzzles.constants.ts`: that
 * file is stamped for the puzzles' pictures (`puzzleArtFingerprint.ts`), and a
 * key of the keyboard is in none of them — the same reason `KeyFace` keeps its
 * own.
 */

/** A split key: plain until a half says something, its colour carried by the halves under the letter. */
export const FUTAGO_KEY = "overflow-hidden bg-ivory/80 text-ink";

/** A half of a split key nothing is known of yet: the plain key's own paper. */
const HALF_PLAIN = "bg-ivory/80";

/**
 * The letter over two colours: on a small pale chip of its own, so it reads
 * in ink over any pair — green beside grey, orange beside plain paper — where
 * neither the key's ivory nor its ink would read on both halves at once.
 */
export const FUTAGO_KEY_LETTER = "relative z-10 rounded bg-ivory/85 px-1 leading-tight text-ink";

/**
 * A FUTAGO'S KEY, SPLIT DOWN THE MIDDLE (`futago.ts`): its left half coloured
 * with what the first board's guesses have said of the letter, its right half
 * with the second board's, as Dordle splits its keys. The owner's ticket,
 * 2026-09-26: "each keyboard key is split into two halves showing each
 * board's colour." Drawn under the letter, filling the key, and taking no
 * room, so a split keyboard is exactly as big as a plain one.
 *
 * A YOTSUGO'S KEY (`yotsugo.ts`) is split in four corners the same way, each
 * corner the quarter of the board it stands for: the first word's top left,
 * the second's top right, the third's bottom left and the fourth's bottom
 * right, as the four words stand on the two boards above.
 */
export function FutagoKeyHalves<Mark extends string>({ marks, marked }: { marks: readonly (Mark | undefined)[]; marked: Record<Mark, string> }) {
  const corners = marks.length > 2;
  return (
    <span className={`pointer-events-none absolute inset-0 ${corners ? "grid grid-cols-2 grid-rows-2" : "flex"}`} aria-hidden="true" data-testid="futago-key-halves">
      {marks.map((mark, board) => (
        <span key={board} className={`${corners ? "h-full w-full" : "h-full w-1/2"} ${mark === undefined ? HALF_PLAIN : marked[mark]}`} data-board={board} data-mark={mark ?? ""} />
      ))}
    </span>
  );
}

/** Each word's place in words, for a screen reader: "first word", up to "fourth word". */
const WORD_PLACES = ["pword.key.firstWord", "pword.key.secondWord", "pword.key.thirdWord", "pword.key.fourthWord"] as const;

/** What a screen reader hears of a split key's parts: "first word: in its place; second word: not in it", and so on to a fourth. */
export function futagoKeyWords<Mark extends string>(marks: readonly (Mark | undefined)[], words: Record<Mark, string>, say: Say = translatorFor(DEFAULT_LOCALE)): string {
  const said = (mark: Mark | undefined) => (mark === undefined ? say("pword.key.notTried") : words[mark]);
  const place = (at: number) => (WORD_PLACES[at] === undefined ? say("pword.key.word", { count: String(at + 1) }) : say(WORD_PLACES[at]));
  return marks.map((mark, at) => `${place(at)}${colonOf(say)}${said(mark)}`).join(semicolonOf(say));
}
