"use client";

import { useState, type ReactNode } from "react";

import { ReplayScrubber } from "@/components/history/ReplayScrubber";
import { DEFAULT_APPEARANCE } from "@/components/board/Board.constants";
import type { Appearance } from "@/components/board/board.types";
import { knownCounts, letterKeyMarks, kanaKeyMarks, withHeadStart } from "@/lib/puzzles/keyMarks";
import { headStartKeys } from "@/lib/puzzles/gomoji/headStart";
import { guessesFor } from "@/lib/puzzles/gomoji/layout";
import { languageOf, markGuess } from "@/lib/puzzles/gomoji/code";
import { boardGuesses, hiddenWordsOf } from "@/lib/puzzles/gomoji/futago";
import { dodgeGuesses, wordOfPlay } from "@/lib/puzzles/gomoji/dodgePlay";
import { isDodgeGivens } from "@/lib/puzzles/gomoji/dodgeSeed";
import { isBackwardsGivens } from "@/lib/puzzles/gomoji/backwardsSeed";
import { backwardsGuesses } from "@/lib/puzzles/gomoji/backwardsRows";
import { emptyRow } from "@/lib/puzzles/gomoji/typingRow";
import { asWordCount } from "@/lib/puzzles/gomoji/wordsSeed";
import type { WordStyle } from "@/lib/puzzles/gomoji/wordStyles";
import type { PuzzleLevel } from "@/lib/puzzles/puzzles.types";
import { kanaBase, markKanaGuess } from "@johnmorrisdotca/kotoba";

import { KanaKeyboard } from "./KanaKeyboard";
import { WordBoards } from "./WordBoards";
import type { WordReveal } from "./gomojiGrid.types";
import { useStepMotion } from "./wordReveal";
import { GomojiGrid, type CellArrow } from "./GomojiGrid";
import { WordKeyboard } from "./WordKeyboard";

const NOTHING = () => undefined;
const NONE: ReadonlyMap<string, number> = new Map();

/**
 * A FINISHED GOMOJI, REPLAYED GUESS BY GUESS. The owner, 2026-09-25: "I want the
 * ability to see the keyboard even after the game. we should also have the
 * History Scrubber here so we can replay the words chosen, with the keyboard
 * visible."
 *
 * The board, the scrubber a finished game has (`ReplayScrubber`), and the
 * keyboard read-only — each at the step being looked at: step 0 is the board
 * before the first guess (the free grey word already on it, for kana), and
 * each step after adds one guess, the keys coloured as they were then
 * (`keyMarks.ts`). It opens at the end, as the game finished. It takes the
 * live board's place when a game ends, so nothing above it moves, and a
 * finished puzzle's own page draws the same.
 */
export function WordReplay({
  kind,
  size,
  givens,
  guesses,
  level,
  headStart = false,
  style,
  appearance = DEFAULT_APPEARANCE,
  position,
  animate = true,
  answer = null,
}: {
  kind: "gomoji" | "gomojiKana" | "gomojiMot" | "gomojiWort" | "gomojiPop";
  size: number;
  givens: string;
  guesses: readonly string[];
  /** The level it was played at, which decided its guesses (`layout.ts`). */
  level: PuzzleLevel;
  /** Whether it was played with its Head start: those keys are grey at every step, the first included (`headStart.ts`). */
  headStart?: boolean;
  style: WordStyle;
  /** The reader's board colour; the default wood where nobody has asked for it. */
  appearance?: Appearance;
  /**
   * Where the replay stands, held by the page around it when the box can be
   * opened on its own (`BoardFocus` moves its children, which would start a
   * replay of its own again at the end); null there means the end.
   */
  position?: { at: number | null; go: (index: number) => void };
  /**
   * Whether a step lets its word's letters arrive, or leave on a step back, quickly (`wordReveal.ts`).
   * On unless a consumer turns it off; a device that asks for less motion never sees it either way.
   */
  animate?: boolean;
  /** What stands under the board and over the scrubber: the answer of a word not found (`WordAnswerCard`). Not in the wallpaper's picture. */
  answer?: ReactNode;
}) {
  const last = guesses.length;
  const [own, setOwn] = useState(last);
  const at = position === undefined ? own : (position.at ?? last);
  const setAt = position === undefined ? setOwn : position.go;
  const shownAt = Math.min(at, last);
  const played = guesses.slice(0, shownAt);
  const { motion, done: motionDone } = useStepMotion(shownAt, animate);
  const kana = kind === "gomojiKana";
  const lang = languageOf(kind);

  // What each kind draws at this step: its rows, their marks and arrows, and the keys' colours — for each board of a Futago (`futago.ts`) or quarter of a Yotsugo (`yotsugo.ts`).
  // A dodger's one word is where it stood at the end (`wordOfPlay`), which colours every step alike.
  const dodging = isDodgeGivens(givens);
  const hidden = dodging ? { words: [wordOfPlay(kind, size, level, givens, guesses) ?? ""], grey: null } : (hiddenWordsOf(kind, size, givens) ?? { words: [""], grey: null });
  const grey = kana ? hidden.grey : null;
  const free = grey !== null ? 1 : 0;
  const boardsAfter = (taken: readonly string[]) =>
    hidden.words.map((word) => {
      const guessed = boardGuesses(taken, word);
      const rows = grey !== null ? [grey, ...guessed] : [...guessed];
      const kanaMarks = kana ? rows.map((row) => markKanaGuess([...row], [...word])) : [];
      const marks = kana ? kanaMarks.map((row) => row.map((each) => each.mark)) : rows.map((row) => markGuess(row, word));
      const arrows: CellArrow[][] = kanaMarks.map((row) =>
        row.map((each) => (each.wrongSize && each.wrongMark ? "↓↑" : each.wrongSize ? "↓" : each.wrongMark ? "↑" : "")),
      );
      return { word, guessed, rows, marks, arrows, found: guessed.includes(word), reveal: null as WordReveal | null };
    });
  const boards = boardsAfter(played);
  // The word a step has just put on a board, or taken off it: the one the move lands on going on, the one it leaves going back, however far the move went.
  if (motion !== null) {
    const before = boardsAfter(guesses.slice(0, Math.min(motion.from, last)));
    boards.forEach((board, each) => {
      const was = before[each]!;
      if (motion.dir === "in" && board.rows.length > was.rows.length) board.reveal = { row: board.rows.length - 1, dir: "in" };
      if (motion.dir === "out" && was.rows.length > board.rows.length) {
        const row = was.rows.length - 1;
        board.reveal = { row, dir: "out", gone: { guess: was.rows[row]!, marks: was.marks[row]!, arrows: was.arrows[row] ?? [] } };
      }
    });
  }
  const many = boards.length > 1;
  const { word, rows, marks, arrows, reveal } = boards[0]!;
  // How many of a letter the marks drawn at this step prove, by base for kana: a count on its key from two. Not for a Futago's two words.
  const counted = many ? NONE : knownCounts(rows, marks, kana ? kanaBase : undefined);
  const started = headStart ? headStartKeys(kind, size, givens) : [];
  const lettersOf = (board: (typeof boards)[number]) => withHeadStart(letterKeyMarks(board.guessed, board.word), started, "miss");
  const kanaOf = (board: (typeof boards)[number]) => withHeadStart(kanaKeyMarks(board.rows, board.word), started, "miss");
  const allowed = free + Math.max(guesses.length, dodging ? dodgeGuesses(kind, size) : isBackwardsGivens(givens) ? backwardsGuesses(kind, size, level) : guessesFor(kind === "gomojiKana" ? "gomojiKana" : "gomoji", size, level, free, asWordCount(boards.length)));

  return (
    <div
      className="flex flex-col gap-3"
      data-testid="word-replay"
      data-at={Math.min(at, last)}
      data-last={last}
      data-motion={motion?.dir}
      // The last letter to finish ends the step's motion, so the leaving row is taken off (`wordReveal.ts`).
      onAnimationEnd={(event) => {
        if ((event.target as HTMLElement).dataset.revealEnd === "true") motionDone();
      }}
    >
      {/* The board alone, without the scrubber and keys under it, is what a finished word's wallpaper is taken of (`BoardWallpaper`). */}
      <div data-wallpaper-focus>
      {many ? (
        <WordBoards size={size} rows={allowed} boards={boards} free={free} typing={emptyRow(size)} done style={style} onChoose={NOTHING} appearance={appearance} />
      ) : (
        <GomojiGrid
          size={size}
          rows={allowed}
          guesses={rows}
          marks={marks}
          arrows={arrows}
          free={free}
          typing={emptyRow(size)}
          done
          style={style}
          onChoose={NOTHING}
          appearance={appearance}
          reveal={reveal}
        />
      )}
      </div>
      {answer}
      <ReplayScrubber index={Math.min(at, last)} last={last} onGo={setAt} testId="word-replay" />
      {kana ? (
        <KanaKeyboard
          known={withHeadStart(kanaKeyMarks(rows, word), started, "miss")}
          split={many ? boards.map(kanaOf) : null}
          counted={counted}
          typed={NONE}
          style={style}
          disabled={false}
          readOnly
          onKana={NOTHING}
          onSmall={NOTHING}
          onMark={NOTHING}
          onEnter={NOTHING}
          onBack={NOTHING}
        />
      ) : (
        <WordKeyboard
          known={withHeadStart(letterKeyMarks(played, word), started, "miss")}
          split={many ? boards.map(lettersOf) : null}
          counted={counted} style={style} lang={lang} disabled={false} readOnly onLetter={NOTHING} onEnter={NOTHING} onBack={NOTHING} />
      )}
    </div>
  );
}
