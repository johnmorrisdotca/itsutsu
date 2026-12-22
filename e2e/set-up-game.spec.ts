import { expect, test } from "@playwright/test";

import { newMemberContext } from "./members";
import { chooseBoard, chooseRated, chosenBoard, openMoreSettings, ready, startAndBegin } from "./support";
import { gamesMade } from "./tidy";

/** Every game this file makes, taken away when it finishes (`gamesMade`). */
const tidyAway = gamesMade();


/**
 * Settling a game before there is a game.
 *
 * Every rule used to be chosen on a board that already existed: asking for a
 * game created one, and you landed on something that looked like a live match
 * with its settings still open. This walks the other way round — settle first,
 * then start — and checks the thing that makes it worth doing: nothing is
 * written until the button is pressed.
 */
test.describe("setting a game up before it exists", () => {
  test("writes nothing until the game is started", async ({ page, request }) => {
    const before = await (await request.get("/api/games/mine")).json();
    const count = (before.games ?? before).length ?? 0;

    await page.goto("/games/gomoku/new");
    /*
     * On the MARK, not on the panel being visible. The controls are
     * server-rendered and are real controls before React attaches, so a
     * choice made in that window is dropped — which used to be harmless
     * here, because a select snaps back and this test only counts games.
     * The board is radios now and `chooseBoard` checks that the one it
     * pressed came on, so the race would fail loudly rather than quietly.
     * Loudly is better, and waiting is better than either.
     */
    await ready(page, "set-up-game");
    // Move every control there is, the folded ones included. Nothing has
    // been created by any of it.
    await chooseBoard(page, 19);
    await openMoreSettings(page);
    await chooseRated(page, false);
    await page.getByTestId("shared-rules-move-time").selectOption({ index: 1 });

    const after = await (await request.get("/api/games/mine")).json();
    expect(((after.games ?? after).length ?? 0)).toBe(count);
  });

  test("says what it is about to make, and then makes exactly that", async ({ page, request }) => {
    await page.goto("/games/gomoku/new");
    /*
     * WAIT FOR THE MARKER BEFORE CHOOSING ANYTHING. The selects are
     * server-rendered, so they are real controls before React attaches — and a
     * choice made in that window is dropped in silence while the page goes on
     * looking exactly right. This failed on CI as `19×19` chosen and
     * `9×9 Mini` summarised, which is AGENTS.md's own example of the fault: a
     * bug about timing wearing a bug about boards.
     *
     * It passed locally for months because a warm dev server hydrates faster
     * than the next line arrives. A cold runner does not.
     */
    await ready(page, "set-up-game");
    await chooseBoard(page, 19);
    await openMoreSettings(page);
    await chooseRated(page, false);
    await expect(page.getByTestId("set-up-summary")).toContainText("19×19");

    await startAndBegin(page);
    await page.waitForURL(/\/games\/gomoku\/match\/[a-z0-9]{4}-[a-z0-9]{4}/, { timeout: 30_000 });
    const id = tidyAway(page.url().split("/games/gomoku/match/")[1].split("/")[0]);
    const made = await (await request.get(`/api/games/${id}`)).json();
    expect(made.size).toBe(19);
    expect(made.rated).toBe(false);
    expect(made.variant).toBe("freestyle");
  });

  test("is the game its address names, and cannot become another", async ({ page }) => {
    await page.goto("/games/reversi/new");

    /*
     * No game picker here: the address names the game. That is the crash this
     * screen exists to make impossible — a form that could change the game
     * under its own address leaves the two disagreeing, which is exactly what
     * happened when the rules could be changed on a board already posted.
     */
    await expect(page.getByTestId("shared-rules-variant")).toHaveCount(0);
    /*
     * Reversi is 8×8 and nothing else, so there is no CHOICE of board — and
     * since 0.158.7 the board is shown anyway, as one block, checked like any
     * chosen board. The owner asked for that in as many words: "the Reversi games
     * don't even have a board size… they should! It should show the board size
     * (default) being used." A picker with one option is not a choice, and the
     * board is still a fact about the game somebody is about to play.
     *
     * So the claim is the stronger one rather than the absence this used to
     * assert: the block is there, its picture says 8 — the big number, as every
     * board block is, with no "8×8" line under it — and it is marked as the
     * only one. The summary below still says "8×8": it is a sentence about the
     * game, not a caption under the picture.
     */
    const board = chosenBoard(page);
    await expect(board).toHaveAttribute("data-size", "8");
    await expect(board.getByRole("img", { name: "8 by 8 board" })).toHaveText("8");
    await expect(board.getByTestId("set-up-size-name")).toContainText("Eight");
    await expect(board).not.toContainText("×");
    await expect(board).toHaveAttribute("data-only", "true");
    await expect(page.getByTestId("set-up-size")).toHaveCount(1);
    await expect(page.getByTestId("set-up-summary")).toContainText("Reversi");
    await expect(page.getByTestId("set-up-summary")).toContainText("8×8");
  });

  test("is reachable from the game's own page, for that game", async ({ browser, baseURL }) => {
    /*
     * It used to be reached from the one-line sentence in the lobby, by
     * picking a game in it first. The sentence has gone: a game's own page
     * leads here, and the loud button on it says Play, because pressing Play
     * should lead to starting a game.
     */
    // A member of their own: one with a Reversi game going is offered Continue in Play's place, and the operator may have one.
    const context = await newMemberContext(browser, baseURL!, "setupreversi");
    const page = await context.newPage();
    await page.goto("/games/reversi");
    await page.getByTestId("game-set-up").click();
    await page.waitForURL(/\/games\/reversi\/new$/);
    await expect(page.getByTestId("set-up-summary")).toContainText("Reversi");
    await context.close();
  });
});
