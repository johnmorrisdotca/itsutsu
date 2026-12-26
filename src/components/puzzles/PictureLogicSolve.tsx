"use client";
import type { Say } from "@/lib/i18n/messages.types";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { checkSentence } from "@/lib/puzzles/checkWords";

import { useCallback, useMemo, useState } from "react";

import { PICK_CHIP_OPEN, PICK_CHIP_SHUT, PICK_WORD_CHIP } from "@/components/live/picker.constants";
import { PLAY_SURFACE, ROOM_FOR_THREE_LINES } from "@/components/ui/ui.constants";
import { checkPictureLogic } from "@/lib/puzzles/pictureLogic/check";
import { answerOfCells, decodeCells, decodeClues, decodePicture, encodeCells } from "@/lib/puzzles/pictureLogic/code";
import { hintedState, pictureChecked, pictureHint, pictureWrong } from "@/lib/puzzles/pictureLogic/help";
import { metLines, painted, type Pen } from "@/lib/puzzles/pictureLogic/paint";
import type { CellState } from "@/lib/puzzles/pictureLogic/pictureLogic.types";
import { encodePictureLogicProgress } from "@/lib/puzzles/puzzleProgress";
import { encodeStepLog, openingSteps } from "@/lib/puzzles/stepLog";
import type { Puzzle } from "@/lib/puzzles/puzzles.types";
import { readyMark, useHydrated } from "@/lib/ui/hydrated";

import { PictureLogicGrid } from "./PictureLogicGrid";
import { pinnedClues } from "./PictureLogicPinned";
import { PuzzleSteps } from "./PuzzleSteps";
import { pictureCellWords, pictureCopy } from "./gridWords";
import { SolveCheck, SolveDone, SolveHeader, SolvePaused, type ResumedRun, type SolveRace, useSolve } from "./solveShared";
import { SolveHint } from "./SolveHint";
import { SolveShow } from "./SolveShow";
import { TsunagiViewport } from "./TsunagiViewport";
import { useStepHistory } from "./useStepHistory";

const PENS: readonly Pen[] = ["shade", "mark"];

/**
 * How near the board of more than twenty squares may be zoomed, and where it opens.
 * A 50×50 fitted to a phone has cells under six pixels wide, so a thumb needs
 * eight times that; and a board with a hundred clues is not read whole, so it
 * opens at three times, with Fit still one press away.
 */
const BIG_FROM = 40;
const BIG_MOST_ZOOM = 8;
const BIG_START_ZOOM = 3;

/**
 * Solving Picture logic: tap a square to shade it, again to mark it ✕, again
 * to clear it — or, with the ✕ pen, ✕ first — and drag along a row or a column
 * to do the same to every square like the first. The puzzle is done the moment
 * the shading meets every clue, the check the server runs
 * (`checkPictureLogic`); the ✕s are the player's notes and never count. The
 * answer handed in is the picture; the run kept half way is the grid with its
 * ✕s (`pictureLogic/code.ts`).
 *
 * The two big boards are looked at through the zoom Tsunagi's and Bridges' big
 * boards have (`TsunagiViewport`): Fit, the arrows, the wheel, and the view
 * nudged when a drag nears an edge.
 */
export function PictureLogicSolve({
  puzzle,
  hasAccount,
  race = null,
  checks = null,
  resumed = null,
  hints = false,
}: {
  puzzle: Puzzle;
  hasAccount: boolean;
  race?: SolveRace | null;
  checks?: number | null;
  resumed?: ResumedRun | null;
  hints?: boolean;
}) {
  const hydrated = useHydrated();
  const say = usePageTranslations();
  const copy = pictureCopy(say.locale);
  const { kind, size, seed } = puzzle;
  const clues = useMemo(() => decodeClues(puzzle.givens, size)!, [puzzle.givens, size]);
  const picture = useMemo(() => decodePicture(puzzle.solution, size) ?? [], [puzzle.solution, size]);
  const blank = useMemo(() => encodeCells(new Array<CellState>(size * size).fill(0)), [size]);
  // The grid as it stands, as it is kept: a run picked up again starts from what it was left with.
  const [drawing, setDrawing] = useState<string>(() => (resumed !== null && decodeCells(resumed.progress, size) !== null ? resumed.progress : blank));
  const [pen, setPen] = useState<Pen>("shade");
  const [checked, setChecked] = useState<{ wrong: number; toShade: number } | null>(null);

  const opening = useMemo(() => (resumed === null ? null : openingSteps(resumed.steps, resumed.progress, size, (code) => (decodeCells(code, size) === null ? null : code))), [resumed, size]);
  const history = useStepHistory(drawing, opening);
  const current = useMemo(() => decodeCells(drawing, size) ?? [], [drawing, size]);
  const shown = useMemo(() => decodeCells(history.shown, size) ?? current, [history.shown, size, current]);

  const { startedAt, elapsedMs, done, begin, finish, pausing, checking, hinting } = useSolve(puzzle, hasAccount, race, checks, {
    progress: encodePictureLogicProgress(current),
    steps: () => encodeStepLog(history.steps),
    resumed,
  }, hints);
  const live = done === null && !pausing.paused && !history.reviewing;

  /* The grid set to a new state, from a tap, a drag or a hint: the one door every change goes through. */
  const change = useCallback(
    (next: CellState[], touched: readonly number[]) => {
      const at = begin();
      const code = encodeCells(next);
      setDrawing(code);
      for (const cell of touched) hinting.unmark(cell);
      setChecked(null);
      const answer = answerOfCells(next);
      if (checkPictureLogic(size, puzzle.givens, answer).ok) void finish(answer, at);
    },
    [begin, hinting, size, puzzle.givens, finish],
  );

  const paint = (run: readonly number[]) => {
    if (!live) return;
    change(painted(current, run, pen), run);
  };

  /* Show: every shade and ✕ the picture does not have, marked until changed. A Check's worth, so paid for as one. */
  const show = () => {
    if (!checking.spend()) return;
    hinting.mark(pictureWrong(current, picture));
    setChecked(pictureChecked(current, picture));
  };
  const check = () => {
    if (!checking.spend()) return;
    setChecked(pictureChecked(current, picture));
  };
  /* Hint: one square put as the picture has it, shaded or ✕. */
  const hint = () => {
    const cell = pictureHint(size, current, picture);
    if (cell === null || !hinting.spend()) return;
    const next = [...current];
    next[cell] = hintedState(picture, cell);
    change(next, [cell]);
  };

  /* Every step as the cells it holds, each made once: a board of 2,500 squares kept for hundreds of steps cannot split them all again at every paint. */
  const [split] = useState(() => new Map<string, string[]>());
  const steps = useMemo(
    () =>
      history.steps.map((code) => {
        const known = split.get(code);
        if (known !== undefined) return known;
        const cells = [...code];
        split.set(code, cells);
        return cells;
      }),
    [history.steps, split],
  );
  const finished = done !== null && done.outOfGuesses !== true;
  const solvedCells = useMemo(() => picture.map((shaded): CellState => (shaded ? 1 : 0)), [picture]);
  const gridCells = finished ? solvedCells : shown;
  const met = useMemo(() => metLines(clues, gridCells), [clues, gridCells]);
  const pinned = useMemo(() => pinnedClues(clues, met), [clues, met]);
  return (
    <section className={`${PLAY_SURFACE} flex flex-col gap-4`} data-testid="puzzle-play" data-kind={kind} data-seed={seed} data-drawing={drawing} {...readyMark(hydrated)}>
      <SolveHeader puzzle={puzzle} elapsedMs={elapsedMs} pausing={pausing} />
      <SolvePaused pausing={pausing}>
        <TsunagiViewport size={size} name="picture" pinned={pinned} mostZoom={size >= BIG_FROM ? BIG_MOST_ZOOM : undefined} startZoom={size >= BIG_FROM ? BIG_START_ZOOM : undefined}>
          <PictureLogicGrid clues={clues} cells={gridCells} met={met} wrong={hinting.marked} done={done !== null || history.reviewing} finished={finished} onPaint={paint} />
        </TsunagiViewport>
      </SolvePaused>
      <PuzzleSteps steps={steps} viewing={history.viewing} go={history.go} size={size} say={(value) => pictureCellWords(say.locale)[value] ?? value} />
      {done === null ? (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <div className="grid basis-full grid-cols-3 gap-1.5 sm:flex sm:basis-auto" role="radiogroup" aria-label={copy.pensLabel} data-testid="picture-pens">
              {PENS.map((each) => (
                <button
                  key={each}
                  type="button"
                  role="radio"
                  aria-checked={pen === each}
                  onClick={() => setPen(each)}
                  className={`${PICK_WORD_CHIP} ${pen === each ? PICK_CHIP_OPEN : PICK_CHIP_SHUT}`}
                  data-testid={`picture-pen-${each}`}
                >
                  {copy.pens[each]}
                </button>
              ))}
            </div>
            <SolveCheck checking={checking} onCheck={check} disabled={startedAt === null || pausing.paused} />
            <SolveShow checking={checking} onShow={show} disabled={startedAt === null || pausing.paused} />
            <SolveHint hinting={hinting} onHint={hint} disabled={startedAt === null || pausing.paused} racing={race !== null} />
          </div>
          <span className={`text-sm text-muted ${ROOM_FOR_THREE_LINES}`} data-testid={checked !== null ? "puzzle-checked" : "picture-said"} aria-live="polite">
            {checked !== null ? checkedLine(checked, say) : pen === "shade" ? copy.howTo : copy.howToMark}
          </span>
        </div>
      ) : (
        <SolveDone puzzle={puzzle} done={done} hasAccount={hasAccount} race={race} checks={checking.allowed} />
      )}
    </section>
  );
}

/** What Check says: how many squares are wrong, and how many of the picture's are still to shade, never which. */
function checkedLine({ wrong, toShade }: { wrong: number; toShade: number }, say: Say): string {
  return checkSentence(say, "pgrid.check.okSquares", wrong, "pgrid.check.wrongSquare", toShade > 0 ? say("pgrid.check.leftShade", { count: String(toShade) }) : null);
}
