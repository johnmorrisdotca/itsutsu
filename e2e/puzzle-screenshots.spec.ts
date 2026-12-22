import { mkdirSync } from "node:fs";

import { expect, test } from "@playwright/test";

import { joinQuery, playPath } from "../src/lib/gomoku/slugs";
import { generatePuzzle } from "../src/lib/puzzles/generate";
import { prepareEveryPuzzle } from "../src/lib/puzzles/prepareEvery";
import { markKanaGuess } from "@johnmorrisdotca/kotoba";
import { kanaWordsOf } from "../src/lib/puzzles/gomojiKana/kanaWords";
import { decodeStones } from "../src/lib/puzzles/hiddenStones/code";
import { decodeJigsaw } from "../src/lib/puzzles/jigsaw/code";
import { decodeKiller } from "../src/lib/puzzles/killer/code";
import { decodePlay } from "../src/lib/puzzles/koushi/lattice";
import { decodeMoreOrLess } from "../src/lib/puzzles/moreOrLess/code";
import { decodeCells } from "../src/lib/puzzles/puzzleCode";
import { decodeTowers } from "../src/lib/puzzles/towers/code";
import { BLACK, decodeBlackAndWhite, EMPTY } from "../src/lib/puzzles/blackAndWhite/code";
import { boardOf, decodeBridges } from "../src/lib/puzzles/bridges/code";
import { decodeLine } from "../src/lib/puzzles/hitofude/code";
import { decodeLayout as decodeSuido, hintFor, newGame as newSuidoGame, quartersBetween, turnAt } from "@johnmorrisdotca/suido";
import { decodePicture } from "../src/lib/puzzles/pictureLogic/code";
import { carriedFrom, columnAt, decodeMoves as decodeSolitaireMoves, isColumnPile, replay } from "@johnmorrisdotca/toranpu/klondike";
import { decodeMoves as decodeFreeCellMoves, replayFreeCell } from "@johnmorrisdotca/toranpu/freecell";
import { decodeMoves as decodeSpiderMoves, replaySpider } from "@johnmorrisdotca/toranpu/spider";
import { solitaireRules } from "../src/lib/puzzles/solitaire/generate";
import { decodeMoves } from "@johnmorrisdotca/jarajara";
import { decodeCubeMoves, moveNotation } from "@johnmorrisdotca/kyuubu";
import { WORD_STONE_LOOK } from "../src/components/puzzles/puzzles.constants";
import { answersFor } from "../src/lib/puzzles/gomoji/code";
import { isPencilKind } from "../src/lib/puzzles/pencil/pencil.constants";
import type { PuzzleKind, PuzzleLevel } from "../src/lib/puzzles/puzzles.types";
import { tapKana } from "./kanaTyping";
import { drawThrough, placedMaze, wayThrough } from "./meikyuu";
import { levelOf, playByTapping } from "./tobiishi";
import { makeNextMark } from "./pencil";
import { ready } from "./support";
import { loadEveryWordList } from "./wordLists";

// Words worked out here, in node, need Gomoji's lists loaded (`wordLists.ts`).
test.beforeAll(loadEveryWordList);

/**
 * One screenshot per puzzle, part way through, into public/art/games/ — the
 * picture on the puzzle's front door, its rules page, its family's card and
 * every list that names it. Run on purpose with `pnpm screenshots:puzzles`,
 * which cuts the thumbnail and writes the stamp after it; not part of the
 * ordinary suite, because it writes files into the repo.
 *
 * A fixed seed, so the same picture comes out of the same grid every time
 * the grid's drawing changes and the stamp says it must be re-taken.
 */
const OUT = "public/art/games";

const SCENES: { kind: PuzzleKind; size: number; level: PuzzleLevel; seed: number; fill: number }[] = [
  // A 9×9 with a third of its blanks filled: enough to read as a puzzle in progress.
  { kind: "numberPlace", size: 9, level: "medium", seed: 20260924, fill: 3 },
  // A 7×7 with every other row's stone placed and a cross or two: the regions, a stone, a ruled-out cell.
  { kind: "hiddenStones", size: 7, level: "easy", seed: 20260924, fill: 2 },
  // A 5×5 with a third of its blanks filled, its marks showing between the cells.
  { kind: "moreOrLess", size: 5, level: "medium", seed: 20260924, fill: 3 },
  // A 7×7 Jigsaw a third filled: the irregular regions are the picture.
  { kind: "jigsaw", size: 7, level: "medium", seed: 20260924, fill: 3 },
  // A 9×9 Diagonal a third filled, its two diagonals shaded.
  { kind: "diagonal", size: 9, level: "medium", seed: 20260924, fill: 3 },
  // A 6×6 Sum Cages a third filled: the dashed cages and their sums are the picture, and a 6×6's read at a thumbnail's size.
  { kind: "sumCages", size: 6, level: "easy", seed: 20260924, fill: 3 },
  // A 5×5 Towers a third filled: the ring of clues on the wood around the square is the picture.
  { kind: "towers", size: 5, level: "medium", seed: 20260924, fill: 3 },
  // An 8×8 Black and White a third filled: printed stones on their shaded cells, and the solver's beside them.
  { kind: "blackAndWhite", size: 8, level: "medium", seed: 20260924, fill: 3 },
  // Gomoji's own picture is its name in three rows of large stones, GO / MO / JI, white, yellow and green (retaken by the branch below).
  { kind: "gomoji", size: 4, level: "easy", seed: 20260924, fill: 0 },
  { kind: "gomojiKana", size: 4, level: "easy", seed: 20260925, fill: 2 },
  // Gomoji Mot and Gomoji Wort: the same shape of picture, French's and German's own words.
  { kind: "gomojiMot", size: 5, level: "easy", seed: 20260925, fill: 2 },
  { kind: "gomojiWort", size: 5, level: "easy", seed: 20260925, fill: 2 },
  // A five-letter Pop Gomoji, two everyday words in and the answer begun: the colours on the same board as Gomoji's.
  { kind: "gomojiPop", size: 5, level: "easy", seed: 20260926, fill: 2 },
  // A 6×6 Tsunagi, level 8 (in the first row, open to anybody), all but two of its lines drawn and one of those begun: marbles, lines and washed cells.
  { kind: "tsunagi", size: 6, level: "easy", seed: 8, fill: 2 },
  // Kumimoji's title picture: KUMI, MOJI and KUMI joined in large tiles on the table's own colour (the scene lays them itself).
  { kind: "kumimoji", size: 11, level: "medium", seed: 20260926, fill: 2 },
  // A Koushi four swaps into its fewest: greens, golds and plain letters still to place, and the four holes of the lattice.
  { kind: "koushi", size: 5, level: "medium", seed: 20260926, fill: 4 },
  // A 9×9 Bridges with every other bridge of its answer laid: ringed islands, singles and doubles, and the full ones filled.
  { kind: "bridges", size: 9, level: "medium", seed: 20260928, fill: 2 },
  // A 10×10 Picture logic with every other row of its picture shaded and a ✕ or two: the clue panels, some struck through, and the picture half out.
  { kind: "pictureLogic", size: 10, level: "medium", seed: 20260929, fill: 2 },
  // A Solitaire turning one card, the first thirty moves of its winning line played: runs down the columns, the
  // foundations begun, the stock and the waste, and the Itsutsu backs on the cards still face down.
  { kind: "solitaire", size: 1, level: "easy", seed: 20260929, fill: 30 },
  // The classic Turtle with its first eight pairs taken, as a person takes them: a tile, then its match. Free tiles lit.
  { kind: "mahjong", size: 15, level: "medium", seed: 20260929, fill: 8 },
  // A 3×3 cube part way to solved: a medium scramble with its last few turns taken back, so a face or two nearly done.
  { kind: "cube", size: 3, level: "medium", seed: 20260930, fill: 3 },
  // A 9×9 Suido with the pieces nearest the pump turned to face as its answer has them, the first twelve: water running out from the pump along them, and the rest still as dealt.
  { kind: "suido", size: 9, level: "medium", seed: 20261001, fill: 12 },
  // A medium heart-shaped maze (level 116 since package 3.0.0 put the lists in the order of the score; it was 102), in at one door and out at the other, the first forty-two cells of its sixty-three drawn through: the walls, the doors, and a green line most of the way.
  { kind: "meikyuu", size: 2, level: "medium", seed: 116, fill: 42 },
  // The heart-shaped board at its longest, the first three of its nine jumps made, as a person makes them: pegs on the heart, the dashed goal hole, and gaps where pegs were taken.
  { kind: "tobiishi", size: 9, level: "hard", seed: 13, fill: 3 },
  // The pencil puzzles (Kazu): each part way, its first marks made by pressing the board as a reader does.
  { kind: "shikaku", size: 7, level: "medium", seed: 20261005, fill: 4 },
  { kind: "akari", size: 7, level: "medium", seed: 20261005, fill: 6 },
  { kind: "loop", size: 7, level: "medium", seed: 20261005, fill: 16 },
  { kind: "hitori", size: 7, level: "medium", seed: 20261005, fill: 5 },
  { kind: "regions", size: 8, level: "easy", seed: 20261005, fill: 5 },
  { kind: "crossSums", size: 8, level: "medium", seed: 20261005, fill: 10 },
  // A 6×6 Hitofude part way: the line drawn from 1 through its first numbers, by a held drag as a reader draws it.
  { kind: "hitofude", size: 6, level: "medium", seed: 20261030, fill: 16 },
  // A Hachinosu's hive, its seven letters in the wood.
  { kind: "hachinosu", size: 1, level: "medium", seed: 20261030, fill: 0 },
  // A Kuniate by its outline, two guesses in: the shape in ink on the paper, in the wood every board has.
  { kind: "kuniate", size: 1, level: "easy", seed: 20261030, fill: 2 },
  // A 9×9 Jirai a good way in: the opening, six more safe squares uncovered, and two mines flagged, as a reader plays it.
  { kind: "jirai", size: 9, level: "medium", seed: 20261005, fill: 6 },
  // A FreeCell with four cells, the first twenty moves of its winning line played: cards in the cells, runs built, a foundation begun.
  { kind: "freecell", size: 4, level: "medium", seed: 20260930, fill: 20 },
  // A two-suit Spider, the first thirty moves of its winning line played: runs of one suit down the columns, the stock dealt into.
  { kind: "spider", size: 2, level: "medium", seed: 20260930, fill: 30 },
];

test.describe("puzzle screenshots", () => {
  test.skip(process.env.GAME_SCREENSHOTS !== "1", "Set GAME_SCREENSHOTS=1 to write them.");
  // The kana Gomoji is made from a list loaded a length at a time, here as in the browser.
  test.beforeAll(prepareEveryPuzzle);

  for (const scene of SCENES) {
    test(scene.kind, async ({ page }) => {
      mkdirSync(OUT, { recursive: true });
      await page.goto(joinQuery(playPath(scene.kind), `?size=${scene.size}&level=${scene.level}&seed=${scene.seed}`));
      await ready(page, "puzzle-play");
      /*
       * NO XP NOTICES IN A PICTURE OF A GAME. The operator this runs as earns XP
       * like anybody, and the first scene of a run caught three "+25 Puzzle
       * solved" notices over the Number Place grid, shipped in 0.305.0 and seen on
       * the puzzle's own page. The notices are hidden for the picture, whatever
       * the operator has waiting.
       */
      await page.addStyleTag({ content: '[data-testid="xp-toast-host"], [data-testid="xp-toast"] { display: none !important; }' });
      const puzzle = generatePuzzle(scene.kind, scene.size, scene.level, scene.seed);
      const cells = page.getByTestId("puzzle-cell");
      let filled = 0;
      // The board colour a Kumimoji scene found, to put back after its picture.
      let feltBefore: string | null = null;
      if (isPencilKind(scene.kind)) {
        // The first marks of the answer, each made by pressing the board; the cursor put away, so the picture is the board as it stands.
        for (let made = 0; made < scene.fill; made += 1) if ((await makeNextMark(page, scene.kind, scene.size, puzzle.solution)) === null) break;
        await page.keyboard.press("Escape");
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
        await page.getByTestId("puzzle-grid").getByTestId("board-surface").first().screenshot({ path: `${OUT}/${scene.kind}.jpg`, type: "jpeg", quality: 82 });
        return;
      }
      if (scene.kind === "hachinosu") {
        await page.getByTestId("puzzle-grid").getByTestId("board-surface").first().screenshot({ path: `${OUT}/${scene.kind}.jpg`, type: "jpeg", quality: 90 });
        return;
      }
      if (scene.kind === "kuniate") {
        await expect(page.getByTestId("kuniate-clue")).toHaveAttribute("data-loaded", "true");
        await page.getByTestId("puzzle-grid").getByTestId("board-surface").first().screenshot({ path: `${OUT}/${scene.kind}.jpg`, type: "jpeg", quality: 90 });
        return;
      }
      if (scene.kind === "hitofude") {
        const board = page.getByTestId("hitofude-board");
        const box = (await board.boundingBox())!;
        const middle = (square: number) => ({ x: box.x + (((square % scene.size) + 0.5) / scene.size) * box.width, y: box.y + ((Math.floor(square / scene.size) + 0.5) / scene.size) * box.height });
        const way = decodeLine(puzzle.solution, scene.size)!.slice(0, scene.fill);
        await page.mouse.move(middle(way[0]!).x, middle(way[0]!).y);
        await page.mouse.down();
        for (const square of way.slice(1)) await page.mouse.move(middle(square).x, middle(square).y, { steps: 2 });
        await page.mouse.up();
        await page.mouse.move(0, 0);
        await expect.poll(async () => decodeLine((await page.getByTestId("puzzle-play").getAttribute("data-code")) ?? "", scene.size)?.length).toBe(scene.fill);
        await page.getByTestId("puzzle-grid").getByTestId("board-surface").first().screenshot({ path: `${OUT}/${scene.kind}.jpg`, type: "jpeg", quality: 90 });
        return;
      }
      if (scene.kind === "jirai") {
        // Safe squares uncovered one tap each, then two mines flagged with Flag on.
        const code = async () => (await page.getByTestId("puzzle-play").getAttribute("data-code")) ?? "";
        for (let made = 0; made < scene.fill; made += 1) {
          const before = await code();
          const safe = [...before].findIndex((character, cell) => character === "." && puzzle.solution[cell] !== "f");
          if (safe === -1) break;
          await page.locator(`[data-testid="jirai-cell"][data-cell="${safe}"]`).click();
          await expect.poll(code).not.toBe(before);
        }
        await page.getByTestId("jirai-flag").click();
        const mines = [...puzzle.solution].flatMap((character, cell) => (character === "f" ? [cell] : [])).slice(0, 2);
        for (const mine of mines) await page.locator(`[data-testid="jirai-cell"][data-cell="${mine}"]`).click();
        // The pointer put away, so no square is lit by it.
        await page.mouse.move(0, 0);
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
        await page.getByTestId("puzzle-grid").getByTestId("board-surface").first().screenshot({ path: `${OUT}/${scene.kind}.jpg`, type: "jpeg", quality: 82 });
        return;
      }
      if (scene.kind === "freecell" || scene.kind === "spider") {
        // The first moves of the winning line, each tapped as a person plays it: the stock, or a card and where it goes.
        const pile = (id: string) => page.locator(`[data-card-pile="${id}"][role="group"] > button`);
        const played = async () => (await page.getByTestId("puzzle-play").getAttribute("data-moves")) ?? "";
        if (scene.kind === "freecell") {
          for (const move of decodeFreeCellMoves(puzzle.solution)!.slice(0, scene.fill)) {
            const before = await played();
            const table = replayFreeCell(puzzle.givens, scene.size, before)!.at(-1)!;
            const at = move.from >= "1" && move.from <= "8" ? table.tableau[Number(move.from) - 1].length - move.count : null;
            await (at === null ? pile(move.from).last() : pile(move.from).and(page.locator(`[data-card-index="${at}"]`))).click({ position: { x: 12, y: 8 } });
            await pile(move.to).last().click();
            await expect.poll(async () => (await played()).length).toBeGreaterThan(before.length);
          }
        } else {
          for (const move of decodeSpiderMoves(puzzle.solution)!.slice(0, scene.fill)) {
            const before = await played();
            const table = replaySpider(puzzle.givens, scene.size, before)!.at(-1)!;
            if (move.kind === "deal") await pile("s").last().click();
            else {
              const at = table.tableau[move.from].cards.length - move.count;
              await pile(String(move.from)).and(page.locator(`[data-card-index="${at}"]`)).click({ position: { x: 10, y: 6 } });
              await pile(String(move.to)).last().click();
            }
            await expect.poll(async () => (await played()).length).toBeGreaterThan(before.length);
          }
        }
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
        await page.getByTestId("puzzle-play").getByTestId("board-surface").first().screenshot({ path: `${OUT}/${scene.kind}.jpg`, type: "jpeg", quality: 82 });
        return;
      }
      if (scene.kind === "solitaire") {
        // The first moves of the winning line, each tapped as a person plays it: the stock, or a card and where it goes.
        const rules = solitaireRules(scene.size, scene.level);
        const pile = (id: string) => page.locator(`[data-card-pile="${id}"][role="group"] > button`);
        for (const move of decodeSolitaireMoves(puzzle.solution)!.slice(0, scene.fill)) {
          const played = (await page.getByTestId("puzzle-play").getAttribute("data-moves")) ?? "";
          const table = replay(puzzle.givens, rules, played)!.at(-1)!;
          if (move.kind !== "carry") await pile("s").last().click();
          else {
            const from = isColumnPile(move.from) ? pile(move.from).and(page.locator(`[data-card-index="${carriedFrom(table, columnAt(move.from), move.to)}"]`)) : pile(move.from).last();
            await from.click({ position: { x: 12, y: 8 } });
            await pile(move.to).last().click();
          }
          await expect.poll(async () => ((await page.getByTestId("puzzle-play").getAttribute("data-moves")) ?? "").length).toBeGreaterThan(played.length);
          filled += 1;
        }
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
        await page.getByTestId("puzzle-play").getByTestId("board-surface").first().screenshot({ path: `${OUT}/${scene.kind}.jpg`, type: "jpeg", quality: 82 });
        return;
      }
      if (scene.kind === "cube") {
        // The scramble's last turns taken back, each typed in cubers' notation as a person would.
        for (const move of decodeCubeMoves(puzzle.solution)!.slice(0, scene.fill)) {
          const typed = moveNotation(move, scene.size);
          await page.keyboard.press(typed.endsWith("'") ? `Shift+${typed[0]}` : typed[0].toLowerCase());
          if (typed.endsWith("2")) await page.keyboard.press(typed[0].toLowerCase());
          filled += 1;
        }
        await expect(page.getByTestId("puzzle-play")).toHaveAttribute("data-moves", /.+/);
        // Every turn finished drawing, so the picture is of a still cube.
        await expect(page.locator("[data-kyuubu]")).toHaveAttribute("data-turning", "false");
        await page.getByTestId("puzzle-play").getByTestId("board-surface").first().screenshot({ path: `${OUT}/${scene.kind}.jpg`, type: "jpeg", quality: 82 });
        return;
      }
      if (scene.kind === "hiddenStones") {
        const stones = decodeStones(puzzle.solution, scene.size)!;
        for (const [row, col] of stones.entries()) {
          if (row % scene.fill !== 0) continue;
          await cells.nth(row * scene.size + col).click();
          filled += 1;
        }
        // Two crosses, in the first row without a stone, on cells that are not its stone.
        const row = stones.findIndex((_, index) => index % scene.fill !== 0);
        for (const col of [0, scene.size - 1].filter((each) => each !== stones[row])) {
          await cells.nth(row * scene.size + col).click();
          await cells.nth(row * scene.size + col).click();
        }
      } else if (scene.kind === "gomoji") {
        /*
         * A TITLE PICTURE, NOT A POSITION. The owner, 2026-10-01: "a clearer GO MO JI
         * in 3 lines, large tiles, for better visibility, on a nice board ... in 3
         * colours: WHITE, YELLOW and GREEN." Three rows are played as a person
         * plays them so the grid draws real stones, then the board's own stones
         * are laid out two across and three down, each as large as the board
         * allows and lettered GO / MO / JI, one colour to a row. The board, its
         * felt, its stones and their shading are the game's; only this picture's
         * stones are larger than any a player sees.
         */
        const fillers = answersFor(scene.size, false).filter((word) => word !== puzzle.solution);
        for (const guess of fillers.slice(0, 2)) {
          await page.keyboard.type(guess);
          await page.keyboard.press("Enter");
          filled += 1;
        }
        await page.keyboard.type(fillers[2]!);
        await expect(page.locator('[data-testid="word-tile"] span')).toHaveCount(3 * scene.size);
        await page.evaluate(
          ({ looks, SIZE }) => {
            const rows = ["GO", "MO", "JI"];
            // The green of a found letter, brightened so it reads as green on green felt at a thumbnail's size.
            const green = { background: "radial-gradient(circle at 35% 30%, #b8f27a 0%, #4fc04a 45%, #1f7a2c 100%)", color: "#0d2a12" };
            const colours = [looks.typed, looks.kin, green];
            const tiles = [...document.querySelectorAll<HTMLElement>('[data-testid="word-tile"]')];
            const box = tiles[0]!.parentElement!;
            const face = box.closest<HTMLElement>('[data-testid="board-surface"]')!.firstElementChild!.firstElementChild!;
            // The smaller grid's lines and heavy border are for the real play area; this picture draws its own cells below.
            for (const each of [...face.children]) if (each !== box) (each as HTMLElement).style.display = "none";
            // Two across, three down, in squares: as tall as the board lets them be.
            Object.assign(box.style, { left: "21.3%", top: "7%", width: "57.4%", height: "86%", gap: "0", padding: "0", border: "3px solid #0b2a18" });
            box.style.gridTemplateColumns = "repeat(2, minmax(0, 1fr))";
            box.style.gridTemplateRows = "repeat(3, minmax(0, 1fr))";
            tiles.forEach((tile, index) => {
              const row = Math.floor(index / SIZE);
              const at = index % SIZE;
              if (row > 2 || at > 1) {
                tile.style.display = "none";
                return;
              }
              Object.assign(tile.style, { border: "1.5px solid #0b2a18", background: "rgba(255,255,255,0.05)" });
              const stone = tile.querySelector("span")!;
              stone.textContent = rows[row]![at]!;
              Object.assign(stone.style, colours[row]!, { width: "94%", height: "94%", fontSize: "calc(100cqw / 2 * 0.62)", fontWeight: "800" });
            });
          },
          { looks: WORD_STONE_LOOK, SIZE: scene.size },
        );
      } else if (scene.kind === "gomojiMot") {
        // Two words that are not the answer, then the answer's first letters, typed as a person types them.
        const fillers = ["porte", "table"];
        for (const guess of fillers.filter((word) => word !== puzzle.solution).slice(0, scene.fill)) {
          await page.keyboard.type(guess);
          await page.keyboard.press("Enter");
          filled += 1;
        }
        await page.keyboard.type(puzzle.solution.slice(0, 2));
      } else if (scene.kind === "gomojiPop") {
        // Two everyday English words, which Pop Gomoji takes as guesses beside its own list, then the answer's first letters.
        for (const guess of ["house", "table", "crane"].filter((word) => word !== puzzle.solution).slice(0, scene.fill)) {
          await page.keyboard.type(guess);
          await page.keyboard.press("Enter");
          filled += 1;
        }
        await page.keyboard.type(puzzle.solution.slice(0, 2));
      } else if (scene.kind === "gomojiWort") {
        // German's answer may carry an umlaut, which `keyboard.type` cannot send: the on-screen keys instead,
        // shown first — hidden by default on a desktop's pointer, as a phone's own screen would show them.
        await page.getByTestId("word-keys-toggle").click();
        for (const guess of ["haben", "leben"].filter((word) => word !== puzzle.solution).slice(0, scene.fill)) {
          for (const letter of guess) await page.getByTestId(`word-key-${letter}`).click();
          await page.getByTestId("word-key-enter").click();
          filled += 1;
        }
        for (const letter of puzzle.solution.slice(0, 2)) await page.getByTestId(`word-key-${letter}`).click();
      } else if (scene.kind === "gomojiKana") {
        // Two common words that light something up, then the word's first two kana: the colours, the arrows if any, and the free grey row above.
        const target = [...puzzle.solution];
        const lit = kanaWordsOf(scene.size).easy.filter(
          (word) => word !== puzzle.solution && markKanaGuess([...word], target).some((each) => each.mark !== "miss"),
        );
        for (const guess of lit.slice(0, scene.fill)) {
          await tapKana(page, guess);
          await page.getByTestId("kana-key-enter").click();
          filled += 1;
        }
        await tapKana(page, target.slice(0, 2).join(""));
        // The picture is the grid alone, with its keys put away again.
        await page.getByTestId("word-keys-toggle").click();
      } else if (scene.kind === "tsunagi") {
        // Drawn by dragging, as a player draws: the whole board on screen, then each line through its cells' centres.
        await page.setViewportSize({ width: 1280, height: 1100 });
        const box = (await page.getByTestId("tsunagi-board").boundingBox())!;
        const centre = (cell: number) => ({
          x: box.x + (((cell % scene.size) + 0.5) * box.width) / scene.size,
          y: box.y + ((Math.floor(cell / scene.size) + 0.5) * box.height) / scene.size,
        });
        const letters = [...new Set([...puzzle.givens].filter((char) => char !== "."))];
        for (const [at, letter] of letters.entries()) {
          if (at >= letters.length - scene.fill + 1) break;
          const line = tsunagiLine(puzzle.givens, puzzle.solution, scene.size, letter);
          const cells = at === letters.length - scene.fill ? line.slice(0, Math.ceil(line.length / 2)) : line;
          await page.mouse.move(centre(cells[0]!).x, centre(cells[0]!).y);
          await page.mouse.down();
          for (const cell of cells.slice(1)) await page.mouse.move(centre(cell).x, centre(cell).y, { steps: 3 });
          await page.mouse.up();
          filled += 1;
        }
      } else if (scene.kind === "kumimoji") {
        // Tapped from the hand onto the table, as a player lays them; Fit and the pad are controls, not part of the picture.
        await page.addStyleTag({ content: '[data-testid="kumimoji-fit"], [data-testid="kumimoji-arrows"], [data-testid="kumimoji-pad"] { display: none !important; }' });
        // On the default board, ruled as the default Reversi board is: the owner, 2026-09-26, "grid lines, and the default light brown board".
        // The operator's colour is put back after the picture, since it is kept on the account every other scene reads.
        feltBefore = await page.locator('[data-testid="felt-patches"] [aria-checked="true"]').first().getAttribute("data-testid");
        await page.getByTestId("felt-wood").click();
        await page.getByTestId("word-style-reversi").click();
        await expect(page.getByTestId("kumimoji-table")).toHaveAttribute("data-board", "reversi");
        /*
         * A TITLE PICTURE: KUMI across the top, MOJI hanging down from its M,
         * and KUMI again across the foot, ending in MOJI's I. The owner, 2026-10-01:
         * "KUMI and MOJI joined in a cross, and then KUMI joined again with MOJI
         * from the top going down." Ten hand tiles are tapped onto the table's
         * squares as a player lays them, then lettered for the title; the table
         * fits itself to the ten, so its tiles are as large as a table of this
         * shape can make them.
         */
        const title = [
          ["0,1", "K"], ["0,2", "U"], ["0,3", "M"], ["0,4", "I"],
          ["1,3", "O"], ["2,3", "J"],
          ["3,0", "K"], ["3,1", "U"], ["3,2", "M"], ["3,3", "I"],
        ] as const;
        for (const [square] of title) {
          await page.locator('[data-testid="kumimoji-hand-tile"]').first().click();
          await page.locator(`[data-testid="kumimoji-square"][data-square="${square}"]`).click();
          await expect(page.locator(`[data-testid="kumimoji-tile"][data-square="${square}"]`)).toHaveCount(1);
          filled += 1;
        }
        // The game's own cream tiles in their usual ink: KUMI and MOJI are not a crossword's words, so the red "not a word" look is taken off.
        // React draws a tile again whenever the page changes anything round it, which puts back the hand's own letter and that look: so an observer keeps them, not a single edit.
        await page.evaluate((letters) => {
          const apply = () => {
            for (const [square, letter] of letters) {
              const stone = document.querySelector<HTMLElement>(`[data-testid="kumimoji-tile"][data-square="${square}"] span`);
              if (stone === null) continue;
              if (stone.textContent !== letter) stone.textContent = letter;
              stone.classList.remove("border-shu", "bg-shu-soft", "text-shu");
            }
          };
          apply();
          new MutationObserver(apply).observe(document.querySelector('[data-testid="kumimoji-table"]')!, { childList: true, subtree: true, characterData: true });
        }, title);
        await expect(page.locator('[data-testid="kumimoji-tile"] span')).toHaveText(title.map(([, letter]) => letter));
        // Cropped to the ten tiles and a margin of a fifth of a tile, so they fill the picture rather than the table's wide margin.
        const tilesBox = await page.evaluate(() => {
          const boxes = [...document.querySelectorAll('[data-testid="kumimoji-tile"]')].map((tile) => tile.getBoundingClientRect());
          const left = Math.min(...boxes.map((each) => each.left));
          const top = Math.min(...boxes.map((each) => each.top));
          // In the page's own coordinates, so a crop may reach past the top of what is on screen.
          return { left: left + scrollX, top: top + scrollY, right: Math.max(...boxes.map((each) => each.right)) + scrollX, bottom: Math.max(...boxes.map((each) => each.bottom)) + scrollY };
        });
        // A square, as every game's picture is, so the thumbnails keep all of it: the tiles centred in it with a margin of a fifth of a tile.
        const side = Math.max(tilesBox.right - tilesBox.left, tilesBox.bottom - tilesBox.top) + 2 * 0.2 * ((tilesBox.right - tilesBox.left) / 5);
        await page.screenshot({
          path: `${OUT}/${scene.kind}.jpg`,
          type: "jpeg",
          quality: 86,
          fullPage: true,
          clip: { x: (tilesBox.left + tilesBox.right - side) / 2, y: (tilesBox.top + tilesBox.bottom - side) / 2, width: side, height: side },
        });
        if (feltBefore !== null && feltBefore !== "felt-wood") await page.getByTestId(feltBefore).click();
        return;
      } else if (scene.kind === "koushi") {
        // The first few of the fewest swaps, each tapped as a person taps them: one tile, then its partner.
        for (const [a, b] of decodePlay(puzzle.solution)!.swaps.slice(0, scene.fill)) {
          await page.locator(`[data-testid="koushi-tile"][data-koushi-cell="${a}"]`).click();
          await page.locator(`[data-testid="koushi-tile"][data-koushi-cell="${b}"]`).click();
          filled += 1;
        }
      } else if (scene.kind === "mahjong") {
        const moves = decodeMoves(puzzle.solution, puzzle.givens.length)!;
        const tiles = page.getByTestId("mahjong-board");
        for (const move of moves.slice(0, scene.fill)) {
          if (!("pair" in move)) continue;
          await tiles.locator(`[data-slot="${move.pair[0]}"]`).click();
          await tiles.locator(`[data-slot="${move.pair[1]}"]`).click();
          await expect(tiles.locator(`[data-slot="${move.pair[1]}"]`)).toHaveCount(0);
          filled += 1;
        }
      } else if (scene.kind === "suido") {
        // The pieces nearest the pump, each turned as a person turns one, until the water has run out along them: the picture's water is the game's own.
        await page.emulateMedia({ reducedMotion: "reduce" });
        const answer = decodeSuido(puzzle.solution)!.cells;
        let game = newSuidoGame(puzzle.givens)!;
        for (let step = 0; step < scene.fill; step += 1) {
          const cell = hintFor(game, answer);
          if (cell === null) break;
          for (let turns = quartersBetween(game.masks[cell]!, answer[cell]!)!; turns > 0; turns -= 1) {
            await page.getByTestId("suido-cell").nth(cell).click();
            game = turnAt(game, cell);
          }
          filled += 1;
        }
      } else if (scene.kind === "meikyuu") {
        // The line drawn as a player draws it: pressed on the start, taken through the cells of the way, let go part way.
        const placed = await placedMaze(page);
        await drawThrough(page, placed, wayThrough(placed).slice(0, scene.fill));
        filled += scene.fill;
      } else if (scene.kind === "tobiishi") {
        // The first jumps of the level's own answer, each made as a person makes one: a tap on the peg, a tap on the hole.
        await playByTapping(page, levelOf(scene.size, scene.seed).answer, scene.fill);
        filled += scene.fill;
      } else if (scene.kind === "bridges") {
        // Every other bridge of the answer, each tapped as a person lays one: an island, then its partner, once a bridge.
        const board = boardOf(puzzle.givens, scene.size)!;
        const islands = page.getByTestId("bridges-island");
        for (const [span, count] of decodeBridges(board, puzzle.solution)!.entries()) {
          if (count === 0 || span % scene.fill !== 0) continue;
          for (let bridge = 0; bridge < count; bridge += 1) {
            await islands.nth(board.spans[span]!.a).click();
            await islands.nth(board.spans[span]!.b).click();
          }
          filled += 1;
        }
      } else if (scene.kind === "pictureLogic") {
        // Every other row of the picture shaded, a tap a square, and the first empty square of each such row marked ✕ (two taps).
        const picture = decodePicture(puzzle.solution, scene.size)!;
        const squares = page.getByTestId("picture-cell");
        for (let row = 0; row < scene.size; row += scene.fill) {
          const empty = picture.slice(row * scene.size, (row + 1) * scene.size).indexOf(false);
          for (let col = 0; col < scene.size; col += 1) {
            if (picture[row * scene.size + col]) await squares.nth(row * scene.size + col).click();
          }
          if (empty !== -1) {
            await squares.nth(row * scene.size + empty).click();
            await squares.nth(row * scene.size + empty).click();
          }
          filled += 1;
        }
      } else if (scene.kind === "blackAndWhite") {
        const givens = decodeBlackAndWhite(puzzle.givens, scene.size)!;
        const solution = decodeBlackAndWhite(puzzle.solution, scene.size)!;
        for (const [index, given] of givens.entries()) {
          if (given !== EMPTY || index % scene.fill !== 0) continue;
          // One tap for black, two for white.
          await cells.nth(index).click();
          if (solution[index] !== BLACK) await cells.nth(index).click();
          filled += 1;
        }
      } else {
        const givens =
          scene.kind === "moreOrLess"
            ? decodeMoreOrLess(puzzle.givens, scene.size)!.cells
            : scene.kind === "jigsaw"
              ? decodeJigsaw(puzzle.givens, scene.size)!.cells
              : scene.kind === "sumCages"
                ? decodeKiller(puzzle.givens, scene.size)!.cells
                : scene.kind === "towers"
                  ? decodeTowers(puzzle.givens, scene.size)!.cells
                  : decodeCells(puzzle.givens, scene.size)!;
        const solution = decodeCells(puzzle.solution, scene.size)!;
        for (const [index, given] of givens.entries()) {
          if (given !== 0 || index % scene.fill !== 0) continue;
          await cells.nth(index).click();
          await page.getByTestId(`puzzle-key-${solution[index]}`).click();
          filled += 1;
        }
      }
      expect(filled).toBeGreaterThan(0);
      // Nothing selected in the picture: the grid as it stands, not a cursor. Escape lets the chosen cell go;
      // clicking the clock, which this did before, chose nothing else and left the last cell lit in every picture.
      await page.keyboard.press("Escape");
      await expect(page.locator('[data-testid="puzzle-cell"][aria-pressed="true"]')).toHaveCount(0);
      // And no focus ring on the last cell pressed, which Hidden Stones' pictures carried round a cross.
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      const grid = page.getByTestId(scene.kind === "mahjong" ? "mahjong-board-frame" : "puzzle-grid");
      await expect(grid).toBeVisible();
      // The board in its wood and nothing round it, as a game's picture is taken (game-screenshots.spec.ts):
      // the letters and numbers along a played board's edges are for playing it, not for its picture.
      // The owner, 2026-09-26: "they do not have a numbered border."
      // The wood itself (`BoardFrame`'s surface), square or, for a Gomoji of an odd length, a square wider than tall.
      const board = grid.getByTestId("board-surface").first();
      await expect(board).toBeVisible();
      await board.screenshot({ path: `${OUT}/${scene.kind}.jpg`, type: "jpeg", quality: 82 });
    });
  }
});

/** A Tsunagi pair's line in a level's answer, from its first stone to its second. */
function tsunagiLine(layout: string, answer: string, size: number, letter: string): number[] {
  const line = [layout.indexOf(letter)];
  for (;;) {
    const at = line[line.length - 1]!;
    const next = [at - size, at + 1, at + size, at - 1].find(
      (cell) => cell >= 0 && cell < size * size && answer[cell] === letter && !line.includes(cell) && (Math.abs(cell - at) === size || Math.floor(cell / size) === Math.floor(at / size)),
    );
    if (next === undefined) return line;
    line.push(next);
  }
}
