import { expect, test } from "@playwright/test";

import { PUZZLE_SLUGS, playPath } from "../src/lib/gomoku/slugs";
import { generatePuzzle } from "../src/lib/puzzles/generate";
import { prepareEveryPuzzle } from "../src/lib/puzzles/prepareEvery";
import { decodeKanaGivens, KANA_ROWS } from "../src/lib/puzzles/gomojiKana/kanaCode";
import { kanaBase, kanaScore, markKanaGuess } from "@johnmorrisdotca/kotoba";
import { kanaWordsOf } from "../src/lib/puzzles/gomojiKana/kanaWords";
import { tapKana, thumbKana } from "./kanaTyping";
import { freshPuzzleSeed, ready } from "./support";
import { loadEveryWordList } from "./wordLists";

// Words worked out here, in node, need Gomoji's lists loaded (`wordLists.ts`).
test.beforeAll(loadEveryWordList);

/**
 * Gomoji in kana (docs/plans/other/WORD-04-kana.md): a word of kana found
 * in six guesses, coloured by the owner's rules — green, orange, yellow for the
 * column, grey, and an arrow for the wrong size or mark — after a free first
 * word that is grey everywhere, on easy and medium. Typed on the kana keys, as
 * a phone is used, or in romaji on the desk; JMdict is credited on the page.
 */
const KIND = "gomojiKana";
// Its address from before 2026-09-28, which leads on to the one Gomoji (`formerAddresses.ts`).
const AT = `/games/${PUZZLE_SLUGS[KIND]}`;
// Where it is played now: the one Gomoji's board and set-up, the setting in the query (`gameSettings.ts`).
const PLAY = playPath(KIND);

test.beforeAll(prepareEveryPuzzle);

test.describe("the kana word puzzle", () => {
  test("its old front door leads to the one Gomoji, which names it among its languages and word lists", async ({ page }) => {
    await page.goto(AT);
    // One Gomoji now: its old address is a setting of it (the owner, 2026-09-28: "just have 1 and allow language selection").
    await expect(page).toHaveURL(/\/games\/gomoji\?language=japanese$/);
    await expect(page.getByTestId("game-front-door").getByRole("heading", { level: 1 })).toHaveText(/^Gomoji/);
    await expect(page.getByTestId("inspired-by")).toContainText("Wordle");
    await expect(page.getByTestId("game-family")).toContainText("Word games");
    await expect(page.locator('[data-testid="word-setting-row"][data-kind="gomojiKana"]')).toContainText("日本語 かな");
  });

  test("opens with a free word grey everywhere, colours a guess by the rules, and is found in kana", async ({ page }) => {
    const seed = freshPuzzleSeed();
    const puzzle = generatePuzzle(KIND, 3, "easy", seed);
    const { word, grey } = decodeKanaGivens(puzzle.givens, 3)!;
    await page.goto(`${PLAY}&size=3&level=easy&seed=${seed}`);
    await ready(page, "puzzle-play");

    // The free row: the grey word, every place grey, said to be given.
    const free = page.locator('[data-testid="word-tile"][data-free="true"]');
    await expect(free).toHaveCount(3);
    for (let at = 0; at < 3; at += 1) await expect(free.nth(at)).toHaveAttribute("data-mark", "miss");
    await expect(free.first()).toHaveAttribute("aria-label", new RegExp(`^${[...grey!][0]}, `));

    // A guess, tapped on the kana keys, and its colours and arrows read off the grid as the rules give them.
    // A guess that lights something up, and a yellow among it where the list has one, so the keys' yellow is tested too.
    const lights = (each: string, mark: string) => each !== word && markKanaGuess([...each], [...word]).some((one) => one.mark === mark);
    const easy = kanaWordsOf(3).easy;
    const guess = easy.find((each) => lights(each, "kin")) ?? easy.find((each) => each !== word && markKanaGuess([...each], [...word]).some((mark) => mark.mark !== "miss"))!;
    await tapKana(page, guess);
    await page.getByTestId("kana-key-enter").click();
    const expected = markKanaGuess([...guess], [...word]);
    const row = page.locator('[data-testid="word-tile"][data-row="1"]');
    for (const [at, mark] of expected.entries()) {
      await expect(row.nth(at)).toHaveAttribute("data-mark", mark.mark);
      const arrow = mark.wrongSize && mark.wrongMark ? "↓↑" : mark.wrongSize ? "↓" : mark.wrongMark ? "↑" : null;
      if (arrow === null) await expect(row.nth(at)).not.toHaveAttribute("data-arrow", /./);
      else await expect(row.nth(at)).toHaveAttribute("data-arrow", arrow);
    }

    // Each key shows the best colour its kana has had on the board, yellow included (the owner: "the yellow CHI should
    // also be yellow in the keyboard"), green over orange over yellow over grey.
    const rank = { hit: 4, near: 3, kin: 2, miss: 1 } as const;
    const best = new Map<string, keyof typeof rank>();
    for (const played of [grey!, guess]) {
      markKanaGuess([...played], [...word]).forEach((mark, at) => {
        const base = kanaBase([...played][at]!);
        const was = best.get(base);
        if (was === undefined || rank[mark.mark] > rank[was]) best.set(base, mark.mark);
      });
    }
    for (const [base, mark] of best) await expect(page.getByTestId(`kana-key-${base}`)).toHaveAttribute("data-mark", mark);

    // The word itself.
    await tapKana(page, word);
    await page.getByTestId("kana-key-enter").click();
    await expect(page.getByTestId("puzzle-done")).toContainText("Solved");
    await expect(page.getByTestId("kana-credit")).toContainText("JMdict");
  });

  test("romaji typed on the desk becomes kana, the sound being typed waiting beside the prompt", async ({ page }) => {
    await page.goto(`${PLAY}&size=4&level=medium&seed=${freshPuzzleSeed()}`);
    await ready(page, "puzzle-play");
    const place = (at: number) => page.locator('[data-testid="word-tile"][data-row="1"]').nth(at);
    await page.keyboard.type("k");
    await expect(page.getByTestId("kana-romaji")).toHaveText("k…");
    await page.keyboard.type("yo");
    await expect(place(0)).toHaveAttribute("aria-label", /^き, /);
    await expect(place(1)).toHaveAttribute("aria-label", /^ょ, /);
    await page.keyboard.type("u");
    await expect(place(2)).toHaveAttribute("aria-label", /^う, /);
    await expect(page.getByTestId("kana-romaji")).toHaveCount(0);
  });

  test("the clock starts at the first kana typed on the keys, not at the first guess sent", async ({ page }) => {
    // The owner, on an iPhone mid-word: "clock doesn't start on iPhone with keyboard use."
    await page.goto(`${PLAY}&size=4&level=easy&seed=${freshPuzzleSeed()}`);
    await ready(page, "puzzle-play");
    await expect(page.getByTestId("puzzle-pause")).toBeDisabled();
    await tapKana(page, "か");
    await expect(page.getByTestId("puzzle-pause")).toBeEnabled();
    await expect(page.getByTestId("puzzle-clock")).not.toHaveText("0:00", { timeout: 5_000 });
  });

  test("a kana being typed rings its key in any size or mark: ぱ rings は", async ({ page }) => {
    await page.goto(`${PLAY}&size=4&level=medium&seed=${freshPuzzleSeed()}`);
    await ready(page, "puzzle-play");
    await tapKana(page, "ぱ");
    await expect(page.getByTestId("kana-key-は")).toHaveAttribute("data-typed", "true");
    await expect(page.getByTestId("kana-key-か")).not.toHaveAttribute("data-typed", /./);
    // ぱ and は are two of は: its key carries a count.
    await tapKana(page, "は");
    await expect(page.getByTestId("kana-key-は").getByTestId("key-count")).toHaveText("2");
    await page.getByTestId("kana-key-back").click();
    await expect(page.getByTestId("kana-key-は").getByTestId("key-count")).toHaveCount(0);
    await page.getByTestId("kana-key-back").click();
    await expect(page.getByTestId("kana-key-は")).not.toHaveAttribute("data-typed", /./);
  });

  test.describe("on a phone", () => {
    // An iPhone's screen with Safari's bars on it: 664 high, where the whole board and the whole keyboard do not fit together.
    const HIGH = 664;
    test.use({ viewport: { width: 390, height: HIGH }, hasTouch: true, isMobile: true });

    test("the kana typed stay on the screen with the keys, and the page moves once, not per key", async ({ page }) => {
      // The owner, on an iPhone at five kana: "Why don't we see the chars we type?"
      await page.goto(`${PLAY}&size=5&level=easy&seed=${freshPuzzleSeed()}`);
      await ready(page, "puzzle-play");
      const row = page.locator('[data-testid="word-tile"][data-row="1"]');
      const onScreen = async (box: { y: number; height: number } | null) => box !== null && box.y >= 0 && box.y + box.height <= HIGH;
      // A thumb reaches the keys once (they start below the fold), then types where they are.
      await page.getByTestId("kana-key-か").scrollIntoViewIfNeeded();
      await thumbKana(page, "か");
      const settled = await page.evaluate(() => window.scrollY);
      await thumbKana(page, "ぱたっ");
      expect(await page.evaluate(() => window.scrollY), "the page moved while the row was typed").toBe(settled);
      for (let at = 0; at < 4; at += 1) expect(await onScreen(await row.nth(at).boundingBox()), `kana ${at + 1} is off the screen`).toBe(true);
      expect(await onScreen(await page.getByTestId("kana-key-enter").boundingBox()), "Enter is off the screen").toBe(true);
    });

    test("scrolled past the board's top, the first kana leaves the keys on the screen and the row in view", async ({ page }) => {
      // The case the first version got wrong: it scrolled back to the board's top and put Enter below the screen.
      await page.goto(`${PLAY}&size=5&level=easy&seed=${freshPuzzleSeed()}`);
      await ready(page, "puzzle-play");
      const row = page.locator('[data-testid="word-tile"][data-row="1"]');
      const onScreen = async (box: { y: number; height: number } | null) => box !== null && box.y >= 0 && box.y + box.height <= HIGH;
      // The player scrolls until the whole keyboard is up, the board's top gone above.
      await page.getByTestId("kana-key-enter").evaluate((enter) => window.scrollBy(0, enter.getBoundingClientRect().bottom - window.innerHeight + 16));
      expect((await page.getByTestId("puzzle-grid").boundingBox())!.y, "the board's top is still on the screen, so this proves nothing").toBeLessThan(0);
      await thumbKana(page, "かぱたっ");
      for (let at = 0; at < 4; at += 1) expect(await onScreen(await row.nth(at).boundingBox()), `kana ${at + 1} is off the screen`).toBe(true);
      await expect(row.nth(1)).toHaveAttribute("aria-label", /^ぱ, /);
      await expect(row.nth(3)).toHaveAttribute("aria-label", /^っ, /);
      expect(await onScreen(await page.getByTestId("kana-key-enter").boundingBox()), "Enter is off the screen").toBe(true);
    });

    test("小 and ゛゜ say what they will make of the last kana, and are dimmed when nothing", async ({ page }) => {
      // The owner: "no way to enter ga vs Ka and po and little Tsu".
      await page.goto(`${PLAY}&size=4&level=medium&seed=${freshPuzzleSeed()}`);
      await ready(page, "puzzle-play");
      const small = page.getByTestId("kana-key-small");
      const mark = page.getByTestId("kana-key-mark");
      await expect(small).toBeDisabled();
      await expect(mark).toBeDisabled();
      await page.getByTestId("kana-key-か").click();
      await expect(mark).toHaveAttribute("data-makes", "が");
      await expect(small).toBeDisabled();
      await page.getByTestId("kana-key-は").click();
      await expect(mark).toHaveAttribute("data-makes", "ば");
      await mark.click();
      await expect(mark).toHaveAttribute("data-makes", "ぱ");
      await mark.click();
      await expect(page.locator('[data-testid="word-tile"][data-row="1"]').nth(1)).toHaveAttribute("aria-label", /^ぱ, /);
      await page.getByTestId("kana-key-つ").click();
      await expect(small).toHaveAttribute("data-makes", "っ");
      await small.click();
      await expect(page.locator('[data-testid="word-tile"][data-row="1"]').nth(2)).toHaveAttribute("aria-label", /^っ, /);
      await page.getByTestId("kana-key-な").click();
      await expect(mark).toBeDisabled();
      await expect(small).toBeDisabled();
    });
  });


  test("the colour guide opens and closes by click, key and outside press, and leaves the game as it was", async ({ page }) => {
    const seed = freshPuzzleSeed();
    await page.goto(`${PLAY}&size=4&level=hard&seed=${seed}`);
    await ready(page, "puzzle-play");
    await ready(page, "word-help-open");
    const open = page.getByTestId("word-help-open");
    const dialog = page.getByTestId("word-help-dialog");
    // A labelled button on the game itself, in view without scrolling.
    await expect(open).toContainText("Colour guide");
    await expect(open).toBeInViewport();
    await expect(dialog).toHaveCount(0);
    await open.click();
    await expect(dialog).toBeVisible();
    // Every colour is named, each beside a real mark of that colour.
    for (const name of ["Green", "Orange", "Yellow", "Black", "Arrow down", "Arrow up", "Both arrows"]) await expect(dialog).toContainText(name);
    await expect(dialog.getByTestId("word-help-mark")).toHaveCount(7);
    await expect(dialog.getByTestId("word-help-key").first()).toBeVisible();
    // Escape leaves it, and the focus is back on the button that opened it.
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(open).toBeFocused();
    // The × leaves it.
    await open.click();
    await page.getByTestId("word-help-close").click();
    await expect(dialog).toHaveCount(0);
    // So does Got it, pressed by keyboard alone.
    await open.focus();
    await page.keyboard.press("Enter");
    await expect(dialog).toBeVisible();
    await page.getByTestId("word-help-done").focus();
    await page.keyboard.press("Enter");
    await expect(dialog).toHaveCount(0);
    // And a press outside it, on the backdrop.
    await open.click();
    await page.mouse.click(2, 2);
    await expect(dialog).toHaveCount(0);
    // The game is as it was: nothing guessed, the clock not started by looking.
    await expect(page.locator('[data-testid="word-tile"][data-mark="hit"], [data-testid="word-tile"][data-mark="near"], [data-testid="word-tile"][data-mark="miss"]')).toHaveCount(0);
  });

  test("hard opens with no free word", async ({ page }) => {
    await page.goto(`${PLAY}&size=4&level=hard&seed=${freshPuzzleSeed()}`);
    await ready(page, "puzzle-play");
    await expect(page.getByTestId("word-tile")).toHaveCount(4 * KANA_ROWS);
    await expect(page.locator('[data-testid="word-tile"][data-free="true"]')).toHaveCount(0);
  });

  test("six words that miss end it, show the word and score what they found", async ({ page }) => {
    const seed = freshPuzzleSeed();
    const puzzle = generatePuzzle(KIND, 3, "hard", seed);
    await page.goto(`${PLAY}&size=3&level=hard&seed=${seed}`);
    await ready(page, "puzzle-play");
    // Six real words none of which is the word and none placing a kana, so no Strict could refuse one.
    const wrong = kanaWordsOf(3).easy.filter((word) => markKanaGuess([...word], [...puzzle.solution]).every((mark) => mark.mark === "miss" || mark.mark === "kin")).slice(0, KANA_ROWS);
    for (const word of wrong) {
      await tapKana(page, word);
      await page.getByTestId("kana-key-enter").click();
    }
    await expect(page.getByTestId("word-out")).toBeVisible();
    await expect(page.getByTestId("word-was")).toHaveText(puzzle.solution);
    // The answer is the biggest thing in that part of the screen: a card of tiles, a kana each (the owner, 2026-11-02).
    const card = page.getByTestId("word-out-card");
    await expect(card).toBeInViewport();
    expect(await page.getByTestId("word-was-word").locator("span").first().evaluate((tile) => parseFloat(getComputedStyle(tile).fontSize))).toBeGreaterThanOrEqual(24);
    // The line says how many guesses there were (the owner, 2026-09-26: "Text is missing numbers").
    await expect(card).toContainText(/Out of \d+ guesses/);
    await expect(page.getByTestId("word-score")).toHaveAttribute("data-total", String(kanaScore(puzzle.solution, wrong, KANA_ROWS, 0).total));
    // Replayed with its keyboard: all six guesses, and at the start nothing guessed yet (hard has no free word).
    const replay = page.getByTestId("word-replay");
    await expect(replay).toHaveAttribute("data-last", String(KANA_ROWS));
    await expect(replay.getByTestId("kana-keyboard")).toHaveAttribute("data-read-only", "true");
    await page.getByTestId("word-replay-start").click();
    await expect(replay.locator('[data-testid="word-tile"][data-row="0"]').first()).toHaveAttribute("data-mark", "empty");
    await expect(replay.locator('[data-testid^="kana-key-"][data-mark="miss"]')).toHaveCount(0);
  });

  test("an easy word replayed from its start still shows the free grey word, its kana out on the keys", async ({ page }) => {
    const seed = freshPuzzleSeed();
    const puzzle = generatePuzzle(KIND, 3, "easy", seed);
    const { word, grey } = decodeKanaGivens(puzzle.givens, 3)!;
    await page.goto(`${PLAY}&size=3&level=easy&seed=${seed}`);
    await ready(page, "puzzle-play");
    await tapKana(page, word);
    await page.getByTestId("kana-key-enter").click();
    await expect(page.getByTestId("puzzle-done")).toContainText("Solved");
    await page.getByTestId("word-replay-start").click();
    const replay = page.getByTestId("word-replay");
    await expect(replay.locator('[data-testid="word-tile"][data-free="true"]')).toHaveCount(3);
    for (const kana of grey!) await expect(replay.getByTestId(`kana-key-${kanaBase(kana)}`)).toHaveAttribute("data-mark", "miss");
  });
});
