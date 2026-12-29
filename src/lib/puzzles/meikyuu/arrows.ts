import { ARROW_HEARTS, clearArrows, decodeRun, makeArrows, newArrowGame, parseArrowRecipe, parseMixedRecipe, stoneRulesOf, tapArrow, unlockArrows, type ArrowGame } from "@johnmorrisdotca/meikyuu";

import { arrowRunFits } from "./arrowRun";
import { wayOfRun } from "./steps";
import { encodeWay, mazeOf } from "./way";

export function arrowPuzzle(code: string) {
  const mixed = parseMixedRecipe(code);
  const recipe = mixed?.arrows ?? parseArrowRecipe(code);
  if (recipe === null) return null;
  return { game: newArrowGame(makeArrows(recipe)), mazeCode: mixed === null ? null : code.split("|")[1]! };
}

export function arrowAnswer(game: ArrowGame, run: string): string {
  return `${wayOfRun(run)}!${game.taken.map((id) => id.toString(36)).join(".")}`;
}

export function arrowProgress(game: ArrowGame, run: string): string {
  return `${run}!${arrowAnswer(game, "").slice(1)}!${game.hearts}`;
}

export function arrowSolution(code: string): string | null {
  const puzzle = arrowPuzzle(code);
  if (puzzle === null) return null;
  const way = puzzle.mazeCode === null ? "" : encodeWay(puzzle.mazeCode);
  const game = clearArrows(unlockArrows(puzzle.game));
  return way !== null && game.status === "cleared" ? arrowAnswer(game, way) : null;
}

// A player can take free arrows before visiting the maze. Once the goal is
// reached, the same order is legal with the locks open.
export function restoreArrows(code: string, progress: string) {
  const puzzle = arrowPuzzle(code);
  if (puzzle === null || !arrowRunFits(progress, puzzle.mazeCode !== null)) return null;
  const [run, ids, hearts] = progress.split("!");
  let game = puzzle.game;
  if (puzzle.mazeCode !== null) {
    const maze = mazeOf(puzzle.mazeCode);
    if (maze === null) return null;
    const mazeGame = decodeRun(maze, run!, stoneRulesOf(true, maze.grid.cells));
    if (mazeGame === null) return null;
    if (mazeGame.solved) game = unlockArrows(game);
  }
  for (const part of ids === "" ? [] : ids!.split(".")) {
    const id = parseInt(part, 36);
    if (id.toString(36) !== part || id >= game.present.length) return null;
    const tap = tapArrow(game, id);
    if (tap.result !== "removed") return null;
    game = tap.game;
  }
  const left = Number(hearts);
  if (left === 0 && game.status === "cleared") return null;
  const restored: ArrowGame = { ...game, hearts: left, mistakes: ARROW_HEARTS - left, status: left === 0 ? "lost" : game.status };
  return { game: restored, mazeCode: puzzle.mazeCode, run: run! };
}

export function checkArrows(code: string, answer: string): boolean {
  if (answer.includes("~")) return false;
  const result = restoreArrows(code, `${answer}!${ARROW_HEARTS}`);
  return result?.game.status === "cleared" && result.game.unlocked;
}
