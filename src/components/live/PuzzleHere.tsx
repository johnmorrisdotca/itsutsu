"use client";

import { useState } from "react";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { pairedText } from "@/lib/gomoku/seatWords";

import type { Appearance, Felt } from "@/components/board/board.types";
import { PuzzleBoardAndSizes, PuzzleSetUp } from "@/components/puzzles/PuzzleSetUp";
import { WordStyleProvider } from "@/components/puzzles/WordStyleContext";
import { WORD_STYLES, type WordStyle } from "@/lib/puzzles/gomoji/wordStyles";
import { PUZZLE_DISPLAY, PUZZLE_SPECS } from "@/lib/puzzles/puzzles.constants";
import type { PuzzleKind } from "@/lib/puzzles/puzzles.types";

import { listedGameOf } from "@/lib/catalogue/gameSettings";
import { GamePicker } from "./GamePicker";
import { SET_UP_SUMMARY } from "./picker.constants";

/**
 * THE SET-UP SCREEN WITH A PUZZLE CHOSEN: the puzzle's name where the game's
 * would be, its grid in the board's own frame where the board's would be
 * (`PuzzleBoardPreview`), and its size, level and Solve where the opponent,
 * the rules and Begin would be.
 *
 * The owner, 2026-09-24, with Numbers open on this screen: "There's an error
 * because we don't have a Preview board for the new games." The tile had
 * opened its puzzles as links and left the rest of the screen describing the
 * last board game, with no picture at all. A puzzle has no seats, clock or
 * opponent, so none of those are asked; the row of families stays, so a
 * press on a board family goes straight back to the game that was chosen.
 */
export function PuzzleHere({
  puzzle,
  onPuzzle,
  variant,
  onGame,
  disabled,
  hasAccount,
  appearance,
  onFelt,
  wordStyle,
}: {
  puzzle: PuzzleKind;
  onPuzzle: (kind: PuzzleKind | null) => void;
  /** The board game the screen still holds, for the moment a reader goes back to one. */
  variant: string;
  onGame: (variant: string) => void;
  disabled: boolean;
  /** Whether this reader has an account, which a race needs. */
  hasAccount: boolean;
  /** The reader's board and the way to change its colour, which the screen already holds for a game (`useFeltChoice`). */
  appearance?: Appearance;
  onFelt?: (felt: Felt) => void;
  /** How the reader last drew a Gomoji grid, so its preview and its Options start there (`WordStyleProvider`). */
  wordStyle?: WordStyle | null;
}) {
  // A Gomoji's language is a setting of it: the summary names the one game.
  const say = usePageTranslations();
  const copy = PUZZLE_DISPLAY[listedGameOf(puzzle)];
  // The size belongs to the puzzle it was chosen for: another puzzle starts at its own usual size.
  const [chosen, setChosen] = useState<{ kind: PuzzleKind; size: number } | null>(null);
  // A size chosen for a Gomoji holds across its languages where the language has it (kana stops at five).
  const size = chosen !== null && listedGameOf(chosen.kind) === listedGameOf(puzzle) && PUZZLE_SPECS[puzzle].sizes.includes(chosen.size) ? chosen.size : PUZZLE_SPECS[puzzle].defaultSize;
  const onSize = (next: number) => setChosen({ kind: puzzle, size: next });
  return (
    // A Gomoji's style is chosen in its Options and drawn on its preview, as on its own set-up page.
    <WordStyleProvider initial={wordStyle ?? WORD_STYLES.reversi} saves={hasAccount}>
      <p className={SET_UP_SUMMARY} data-testid="set-up-summary">
        {pairedText(say, copy.label, copy.kanji)} · {say("live.puzzleForOne")}
      </p>
      <div className="mt-1 flex flex-col gap-3 border-t border-rule pt-3">
        <GamePicker
          value={variant}
          onChange={(next) => {
            onPuzzle(null);
            onGame(next);
          }}
          disabled={disabled}
          label={say("gamepages.game")}
          puzzle={puzzle}
          onPuzzle={onPuzzle}
          underFamilies={
            // The picture and its sizes side by side, in the very row a game's board and its boards stand in.
            <PuzzleBoardAndSizes kind={puzzle} size={size} onSize={onSize} appearance={appearance} onFelt={onFelt} underFamilies />
          }
        />
        {/* Keyed by the listed game, so choosing a Gomoji's language keeps its other choices; its language is the shelf's choice (`WordSettingChips`). */}
        <PuzzleSetUp key={listedGameOf(puzzle)} kind={puzzle} hasAccount={hasAccount} framed={false} sized={{ size, onSize }} onKind={onPuzzle} />
      </div>
    </WordStyleProvider>
  );
}
