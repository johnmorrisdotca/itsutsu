import { expect, test } from "@playwright/test";

import { PUZZLE_SLUGS } from "../src/lib/gomoku/slugs";
import { generateNumberPlace } from "../src/lib/puzzles/numberPlace/generate";
import { decodeCells } from "../src/lib/puzzles/puzzleCode";
import { freshPuzzleSeed, ready } from "./support";

/**
 * AN UNFINISHED PUZZLE IS KEPT, AND WAITS IN MY GAMES.
 *
 * The owner, 2026-09-24: "I started Numbers game, paused it, then clicked away...
 * why is it not showing up in my current games list?" This does exactly that —
 * a number, Pause, and a link in the site's own header — and then finds it on
 * /play, opens it where it was left, and finishes it, after which it is gone.
 * Each run uses a seed of its own, so a row another run kept is not this one.
 */
const SIZE = 4;
const LEVEL = "easy";
const AT = `/games/${PUZZLE_SLUGS.numberPlace}`;

test("paused and left by a link, it is in My games, opens where it was left, and is gone once solved", async ({ page }) => {
  const seed = freshPuzzleSeed();
  const puzzle = generateNumberPlace(SIZE, LEVEL, seed);
  const givens = decodeCells(puzzle.givens, SIZE)!;
  const solution = decodeCells(puzzle.solution, SIZE)!;
  const first = givens.findIndex((given) => given === 0);

  await page.goto(`${AT}/play?size=${SIZE}&level=${LEVEL}&seed=${seed}`);
  await ready(page, "puzzle-play");
  await page.getByTestId("puzzle-cell").nth(first).click();
  await page.getByTestId(`puzzle-key-${solution[first]}`).click();
  await page.getByTestId("puzzle-pause").click();
  await expect(page.getByTestId("puzzle-paused")).toBeVisible();

  // Clicked away, by the site's own navigation, as the owner did.
  await page.getByRole("navigation").getByRole("link", { name: /^My games/ }).first().click();
  await expect(page).toHaveURL(/\/play$/);
  // The puzzles have a tab of their own on My games, with its count on it.
  await ready(page, "tabs");
  await page.locator('[data-testid="tab"][data-tab="going"]').click();
  const row = page.locator(`[data-testid="puzzle-going"][data-seed="${seed}"]`);
  await expect(row, "the puzzle left unfinished is not in My games").toBeVisible();
  await expect(row).toContainText("so far");

  await row.getByTestId("puzzle-going-continue").click();
  await ready(page, "puzzle-play");
  // Opened where it was left and already running: Continue was the resume, so no cover and no second press.
  await expect(page.getByTestId("puzzle-pausable")).toHaveAttribute("data-paused", "false");
  await expect(page.getByTestId("puzzle-pause")).toBeEnabled();
  await expect(page.getByTestId("puzzle-cell").nth(first)).toHaveAttribute("data-value", String(solution[first]));

  for (const [index, given] of givens.entries()) {
    if (given !== 0 || index === first) continue;
    await page.getByTestId("puzzle-cell").nth(index).click();
    await page.getByTestId(`puzzle-key-${solution[index]}`).click();
  }
  await expect(page.getByTestId("puzzle-done")).toContainText("Solved");
  await expect(page.getByTestId("puzzle-paid")).toContainText(/XP|Already paid|allowance/);

  // Solved, it is on Completed among the games; and never still listed as going, under Going.
  await page.goto("/play/completed");
  await expect(page.getByTestId("my-games-finished").getByTestId("puzzle-solved").first()).toBeVisible();
  await page.goto("/play");
  // The page's own list first, so the absence below is about a drawn page.
  await expect(page.getByTestId("my-games")).toBeVisible();
  await expect(page.locator(`[data-testid="puzzle-going"][data-seed="${seed}"]`), "a solved puzzle is still listed as going").toHaveCount(0);
});

test("left by a link without pausing, it is kept too", async ({ page }) => {
  const seed = freshPuzzleSeed();
  const puzzle = generateNumberPlace(SIZE, LEVEL, seed);
  const givens = decodeCells(puzzle.givens, SIZE)!;
  const solution = decodeCells(puzzle.solution, SIZE)!;
  const first = givens.findIndex((given) => given === 0);

  await page.goto(`${AT}/play?size=${SIZE}&level=${LEVEL}&seed=${seed}`);
  await ready(page, "puzzle-play");
  await page.getByTestId("puzzle-cell").nth(first).click();
  await page.getByTestId(`puzzle-key-${solution[first]}`).click();
  await page.getByRole("navigation").getByRole("link", { name: /^My games/ }).first().click();
  await expect(page).toHaveURL(/\/play$/);
  // The puzzles have a tab of their own on My games, with its count on it.
  await ready(page, "tabs");
  await page.locator('[data-testid="tab"][data-tab="going"]').click();
  await expect(page.locator(`[data-testid="puzzle-going"][data-seed="${seed}"]`)).toBeVisible();

  // And the puzzle's own page says Continue, which opens that very grid (the owner, 2026-09-25).
  await page.goto(AT);
  const resume = page.getByTestId("game-resume");
  await expect(resume).toHaveAttribute("href", new RegExp(`seed=${seed}`));
  const resumeHref = await resume.getAttribute("href");

  // So does its set-up screen (reached by New game, which leaves the run in My games): a note of its own above the set-up, naming the run and leading to the same grid, and not among the Start presses (the owner, 2026-09-26, BUG CRITICAL: it showed only Start; 2026-10-06: Continue beside the Start presses read as the way to start what was chosen).
  await page.getByTestId("game-new").click();
  await ready(page, "puzzle-set-up");
  const setUpResume = page.getByTestId("set-up-kept").getByTestId("set-up-resume");
  await expect(setUpResume).toHaveAttribute("href", resumeHref!);
  await expect(setUpResume).toContainText(`Continue your ${SIZE}×${SIZE}`);
  await expect(page.getByTestId("puzzle-play-buttons").getByTestId("set-up-resume")).toHaveCount(0);
  await expect(page.getByTestId("puzzle-play-buttons").locator("a, button").first()).toHaveAttribute("data-testid", "puzzle-solve");
  await setUpResume.click();
  await ready(page, "puzzle-play");
  await expect(page.getByTestId("puzzle-cell").nth(first)).toHaveAttribute("data-value", String(solution[first]));
});

/*
 * THE WRITE IS SLOWER THAN THE CLICK. The run is sent as the puzzle is paused and again as the link is pressed, and My games
 * is read at the same moment, so on a slow write (a cold function, a busy database) the list was drawn without the puzzle
 * and stayed so until the page was loaded again. This holds the write back for longer than a page takes to answer and
 * asks that the puzzle still turns up, with no reload: `KeptRunsSettle` asks the list once more when the write lands.
 * It failed 3 of about 15 on a loaded machine before it, and every time with the write held back.
 */
test("paused and left while the write is slow, it still turns up in My games without a reload", async ({ page }) => {
  await page.route("**/api/puzzles/runs", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1_200));
    await route.continue();
  });
  const seed = freshPuzzleSeed();
  const puzzle = generateNumberPlace(SIZE, LEVEL, seed);
  const givens = decodeCells(puzzle.givens, SIZE)!;
  const solution = decodeCells(puzzle.solution, SIZE)!;
  const first = givens.findIndex((given) => given === 0);

  await page.goto(`${AT}/play?size=${SIZE}&level=${LEVEL}&seed=${seed}`);
  await ready(page, "puzzle-play");
  await page.getByTestId("puzzle-cell").nth(first).click();
  await page.getByTestId(`puzzle-key-${solution[first]}`).click();
  await page.getByTestId("puzzle-pause").click();
  await expect(page.getByTestId("puzzle-paused")).toBeVisible();

  await page.getByRole("navigation").getByRole("link", { name: /^My games/ }).first().click();
  await expect(page).toHaveURL(/\/play$/);
  await ready(page, "tabs");
  await page.locator('[data-testid="tab"][data-tab="going"]').click();
  await expect(
    page.locator(`[data-testid="puzzle-going"][data-seed="${seed}"]`),
    "the puzzle left unfinished never reached My games although its write landed",
  ).toBeVisible();
});
