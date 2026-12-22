import { expect, test, type Page } from "@playwright/test";

import { PUZZLE_SLUGS } from "../src/lib/gomoku/slugs";
import { BLACK, WHITE, decodeBlackAndWhite } from "../src/lib/puzzles/blackAndWhite/code";
import { boardOf, decodeBridges } from "../src/lib/puzzles/bridges/code";
import { decodePicture } from "../src/lib/puzzles/pictureLogic/code";
import { generatePuzzle } from "../src/lib/puzzles/generate";
import { decodeStones } from "../src/lib/puzzles/hiddenStones/code";
import { decodeCells } from "../src/lib/puzzles/puzzleCode";
import { PUZZLE_KIND_LIST, PUZZLE_SPECS } from "../src/lib/puzzles/puzzles.constants";
import type { PuzzleKind } from "../src/lib/puzzles/puzzles.types";
import { HINT_STEP, changeEntry, distance, expectMarked, expectUnmarked, isDrawn, wrongEntry } from "./puzzleMoves";
import { freshPuzzleSeed, ready } from "./support";
import { loadEveryWordList } from "./wordLists";

// Words worked out here, in node, need Gomoji's lists loaded (`wordLists.ts`).
test.beforeAll(loadEveryWordList);

/**
 * CHECK, SHOW AND HINT, ON EVERY KIND OF PUZZLE. The owner, 2026-09-25: "Keeping
 * simple, should be CHECK and SHOW… so LHS Check, Show, RHS Hint." Show marks
 * which cells are wrong (what Hint did until then) and is paid for from the
 * checks; Hint, chosen at set-up, puts one right cell in.
 *
 * Each case makes one wrong entry the way a reader does. Show finds that cell
 * marked, and the mark goes when the cell is changed; Hint leaves one more cell
 * right than there was. Every grid is its own (an unfinished puzzle is kept,
 * and a kept one opens where it was left).
 */

/** A Bridges puzzle's islands and spans, and how many bridges its answer lays on each span. */
function bridgesAnswer(size: number, seed: number) {
  const puzzle = generatePuzzle("bridges", size, "easy", seed);
  const board = boardOf(puzzle.givens, size)!;
  return { board, answer: decodeBridges(board, puzzle.solution)! };
}

/** One bridge laid as a reader lays one: a tap on the span's first island, then on its other. */
async function tapBridge(page: Page, size: number, seed: number, span: number) {
  const { board } = bridgesAnswer(size, seed);
  const islands = page.getByTestId("bridges-island");
  await islands.nth(board.spans[span]!.a).click();
  await expect(islands.nth(board.spans[span]!.a)).toHaveAttribute("data-chosen", "true");
  await islands.nth(board.spans[span]!.b).click();
}

/** What Show marks: a cell, or on Bridges the span a wrong bridge was drawn on. */
function marked(page: Page, kind: PuzzleKind, index: number) {
  if (kind === "bridges") return page.locator(`[data-testid="bridges-bridge"][data-span="${index}"]`);
  if (kind === "pictureLogic") return page.locator(`[data-testid="picture-cell"][data-index="${index}"]`);
  return page.getByTestId("puzzle-cell").nth(index);
}

/** Puts one wrong entry on the grid, and says which cell (on Bridges, which span). */
async function oneWrong(page: Page, kind: PuzzleKind, size: number, seed: number): Promise<number> {
  // A drawn board (the Pencil puzzles, Jirai) has no cell to press by testid: `puzzleMoves.ts` presses it.
  if (isDrawn(kind)) return wrongEntry(page, kind, size, seed);
  if (kind === "bridges") {
    // One bridge more than the answer lays on a span: on an empty span one tap, on a span of one bridge two taps.
    // Nothing is drawn yet, so it crosses nothing; a puzzle with no empty span still has a span of one or fewer.
    const { answer } = bridgesAnswer(size, seed);
    const empty = answer.findIndex((count) => count === 0);
    const span = empty >= 0 ? empty : answer.findIndex((count) => count === 1);
    const wrong = answer[span]! + 1;
    for (let tap = 0; tap < wrong; tap += 1) await tapBridge(page, size, seed, span);
    await expect(marked(page, kind, span)).toHaveAttribute("data-count", String(wrong));
    return span;
  }
  const puzzle = generatePuzzle(kind, size, "easy", seed);
  if (kind === "pictureLogic") {
    // A square the picture leaves empty, shaded by one tap.
    const index = decodePicture(puzzle.solution, size)!.findIndex((shaded) => !shaded);
    await marked(page, kind, index).click();
    await expect(marked(page, kind, index)).toHaveAttribute("data-state", "shaded");
    return index;
  }
  if (kind === "hiddenStones") {
    // A stone in the first row, one along from where its answer is.
    const column = (decodeStones(puzzle.solution, size)![0]! + 1) % size;
    await page.getByTestId("puzzle-cell").nth(column).click();
    return column;
  }
  if (kind === "blackAndWhite") {
    // A cell nobody printed whose answer is white: one tap puts black on it.
    const answer = decodeBlackAndWhite(puzzle.solution, size)!;
    const printed = decodeBlackAndWhite(puzzle.givens.slice(0, size * size), size);
    const index = answer.findIndex((stone, cell) => stone === WHITE && (printed === null || printed[cell] !== BLACK && printed[cell] !== WHITE));
    await page.getByTestId("puzzle-cell").nth(index).click();
    return index;
  }
  const solution = decodeCells(puzzle.solution, size)!;
  const empty = page.locator('[data-testid="puzzle-cell"][data-given="false"]').first();
  const index = Number(await empty.getAttribute("data-index"));
  await empty.click();
  await page.getByTestId(`puzzle-key-${(solution[index]! % size) + 1}`).click();
  return index;
}

/** How many cells on the page hold what the answer has there (on Bridges, spans drawn as it has them): the measure a hint moves by one. */
async function rightCells(page: Page, kind: PuzzleKind, size: number, seed: number): Promise<number> {
  if (kind === "pictureLogic") {
    const picture = decodePicture(generatePuzzle(kind, size, "easy", seed).solution, size)!;
    const states = await page.getByTestId("picture-cell").evaluateAll((all) => all.map((cell) => [Number(cell.getAttribute("data-index")), cell.getAttribute("data-state")] as const));
    return states.filter(([index, state]) => (picture[index] ? state === "shaded" : state === "marked empty")).length;
  }
  if (kind === "bridges") {
    const { answer } = bridgesAnswer(size, seed);
    const drawn = await page.getByTestId("bridges-bridge").evaluateAll((all) => all.map((bridge) => [Number(bridge.getAttribute("data-span")), Number(bridge.getAttribute("data-count"))] as const));
    const counts = new Map(drawn);
    return answer.filter((want, span) => (counts.get(span) ?? 0) === want).length;
  }
  const puzzle = generatePuzzle(kind, size, "easy", seed);
  const cells = page.getByTestId("puzzle-cell");
  if (kind === "hiddenStones") {
    const stones = decodeStones(puzzle.solution, size)!;
    const marks = await cells.evaluateAll((all) => all.map((cell) => cell.getAttribute("data-mark") ?? ""));
    return stones.filter((col, row) => marks[row * size + col] === "stone").length;
  }
  if (kind === "blackAndWhite") {
    const answer = decodeBlackAndWhite(puzzle.solution, size)!;
    const shown = await cells.evaluateAll((all) => all.map((cell) => cell.getAttribute("data-stone") ?? ""));
    return answer.filter((stone, cell) => shown[cell] === (stone === BLACK ? "black" : "white")).length;
  }
  const solution = decodeCells(puzzle.solution, size)!;
  const values = await cells.evaluateAll((all) => all.map((cell) => cell.getAttribute("data-value") ?? ""));
  return solution.filter((value, cell) => values[cell] === String(value)).length;
}

// Every puzzle that offers help (`PuzzleSpec.helps`): a Gomoji's colours are its hints.
// Not Mahjong (`checks: false`): nothing on its table can be wrong, only not yet taken, so it has no Check or Show; its Hint is driven in `mahjong.spec.ts`.
for (const kind of PUZZLE_KIND_LIST.filter((each) => PUZZLE_SPECS[each].helps !== false && PUZZLE_SPECS[each].checks !== false)) {
  test(`${kind}: Show marks the wrong entry until it is changed, and costs a check`, async ({ page }) => {
    const size = PUZZLE_SPECS[kind].defaultSize;
    const seed = freshPuzzleSeed();
    await page.goto(`/games/${PUZZLE_SLUGS[kind]}/play?size=${size}&level=easy&seed=${seed}&checks=3`);
    await ready(page, "puzzle-play");
    const show = page.getByTestId("puzzle-show");

    const index = await oneWrong(page, kind, size, seed);
    const cell = isDrawn(kind) ? null : marked(page, kind, index);
    await expect(show).toBeEnabled();
    await show.click();
    if (isDrawn(kind)) await expectMarked(page, index);
    else await expect(cell!).toHaveAttribute("data-wrong", "true");
    // Paid for from the checks, as a Check is.
    await expect(page.getByTestId("puzzle-check")).toHaveAttribute("data-left", "2");

    // Changed, and the mark goes with the change.
    if (isDrawn(kind)) await changeEntry(page, kind, size, index);
    else if (kind === "bridges") await tapBridge(page, size, seed, index);
    else if (kind === "hiddenStones" || kind === "blackAndWhite" || kind === "pictureLogic") await cell!.click();
    else await page.getByTestId("puzzle-key-clear").click();
    if (isDrawn(kind)) await expectUnmarked(page, index);
    else await expect(cell!).not.toHaveAttribute("data-wrong", "true");
  });

  test(`${kind}: with hints chosen, Hint puts one right cell in`, async ({ page }) => {
    const size = PUZZLE_SPECS[kind].defaultSize;
    const seed = freshPuzzleSeed();
    await page.goto(`/games/${PUZZLE_SLUGS[kind]}/play?size=${size}&level=easy&seed=${seed}&hints=1`);
    await ready(page, "puzzle-play");
    const hint = page.getByTestId("puzzle-hint");
    await expect(hint).toHaveAttribute("data-allowed", "true");
    // The clock starts on the first entry, and Hint waits for it as Check does.
    await oneWrong(page, kind, size, seed);
    if (isDrawn(kind)) {
      // How far the board is from the answer falls: by one where a hint is one mark, by at least one where it is a rectangle or an opening.
      const before = await distance(page, kind, size, seed);
      await hint.click();
      await expect(hint).toContainText("1 used");
      if (HINT_STEP[kind] === "one") await expect.poll(() => distance(page, kind, size, seed)).toBe(before - 1);
      else await expect.poll(() => distance(page, kind, size, seed)).toBeLessThan(before);
      return;
    }
    const before = await rightCells(page, kind, size, seed);
    await hint.click();
    await expect(hint).toContainText("1 used");
    await expect.poll(() => rightCells(page, kind, size, seed)).toBe(before + 1);
  });
}

test("without hints chosen, Hint is there and cannot be pressed, and says where it is chosen", async ({ page }) => {
  const size = PUZZLE_SPECS.numberPlace.defaultSize;
  const seed = freshPuzzleSeed();
  await page.goto(`/games/${PUZZLE_SLUGS.numberPlace}/play?size=${size}&level=easy&seed=${seed}`);
  await ready(page, "puzzle-play");
  await oneWrong(page, "numberPlace", size, seed);
  const hint = page.getByTestId("puzzle-hint");
  await expect(hint).toHaveAttribute("data-allowed", "false");
  await expect(hint).toBeDisabled();
  await expect(hint).toHaveAttribute("title", /set up/);
});

test("the set-up screen's Hints choice travels to the puzzle in its address", async ({ page }) => {
  await page.goto(`/games/${PUZZLE_SLUGS.numberPlace}/new`);
  await ready(page, "puzzle-set-up");
  const solve = page.getByTestId("puzzle-solve");
  await expect(solve).not.toHaveAttribute("href", /hints=/);
  await page.getByTestId("puzzle-hints-on").click();
  await expect(solve).toHaveAttribute("href", /hints=1/);
  await solve.click();
  await ready(page, "puzzle-play");
  await expect(page.getByTestId("puzzle-hint")).toHaveAttribute("data-allowed", "true");
});
