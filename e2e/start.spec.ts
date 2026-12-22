import { expect, test } from "@playwright/test";

import {
  PLAYER_STATE,
  chooseGame,
  chooseOpponent,
  openGamesPage,
  openMoreSettings,
  openSetUpPage,
  matchIdIn,
  startAndBegin,
} from "./support";
import { gamesMade, namesPlayedUnder } from "./tidy";

/** The names this file's games are played under, which outlive the games. See `namesPlayedUnder`. */
const under = namesPlayedUnder();
/** Every game this file makes, taken away when it finishes (`gamesMade`). */
const tidyAway = gamesMade();

/*
 * This file was called "starting a game is one sentence" and tested a one-line
 * form in the lobby with dropdowns in it. The owner called that very bad design and
 * asked for a screen where the game, the board, the pace and the opponent are
 * all settled before anything exists. The sentence is gone.
 *
 * The INTENTIONS it carried are not, and they still live here:
 *  - asking for a game nobody is asking for posts a seat, and it is a real game
 *  - asking for one somebody IS asking for sits you down with them instead
 *  - a stranger's seat is offered even when one of my own stands beside it
 *  - the seats board and who-is-here still sit side by side
 *
 * What went with the sentence, on purpose, is picking a game from the lobby
 * without going anywhere. That was the design being replaced, not a casualty
 * of replacing it.
 */

/** A pace nothing else in the suite asks for, so these seats meet only each other. */
const SEVEN_DAYS = String(7 * 24 * 60 * 60_000);

/** The setup screen, with the game and the pace these tests share already chosen. */
async function askFor(page: import("@playwright/test").Page, variant: string) {
  await openSetUpPage(page);
  await chooseGame(page, variant);
  // The pace and the opponent are behind the summary line now.
  await openMoreSettings(page);
  await page.getByTestId("shared-rules-move-time").selectOption(SEVEN_DAYS);
}

test.describe("asking for a game", () => {
  test("posts a seat when nobody is asking, and the seat is a real game", async ({ page }) => {
    await askFor(page, "trapThree");
    await chooseOpponent(page, "anyone");

    const button = page.getByTestId("set-up-start");
    await expect(button).toBeVisible();
    /*
     * Either it offers to post, or somebody is already asking and it offers to
     * sit — both are correct and which one depends on what the suite has left
     * on the board. Asserting the posting case only would be asserting an
     * order the suite does not promise.
     */
    /*
     * AND BOTH GO BY WAY OF THE DOORSTEP, which is the step this used to skip.
     * Pressing Start states what is about to happen and writes nothing; Begin is
     * what makes the game or takes the seat. Waiting for a match address straight
     * after Start used to work and now waits for ever, which is the change said as
     * plainly as a spec can say it.
     */
    await startAndBegin(page);

    // Whichever it did, it landed on a real game with an address of its own.
    await page.waitForURL(/\/games\/[^/]+\/match\//);
    tidyAway(matchIdIn(page.url()));
  });

  test("sits down at once when somebody is already asking for the same", async ({ page, browser }) => {
    /*
     * The half most easily lost in the move, and the reason it was ported
     * rather than dropped: auto-match and posting a seat are the same wish
     * said twice — the only difference is whether anybody is already asking,
     * and the site knows that.
     */
    const theirs = await browser.newContext({ storageState: PLAYER_STATE });
    const posted = await theirs.request.post("/api/games/live", {
      data: { variant: "trapThree", moveTimeMs: Number(SEVEN_DAYS), open: true },
    });
    expect(posted.status()).toBe(201);
    tidyAway(((await posted.json()) as { id: string }).id);

    await askFor(page, "trapThree");

    // The button says which of the two it will do, because to the person
    // pressing it they are different things: one starts a game, one starts a wait.
    await expect(page.getByTestId("set-up-start")).toContainText(/sit down with/i);
    await expect(page.getByTestId("set-up-match")).toBeVisible();

    await startAndBegin(page);
    await page.waitForURL(/\/games\/[^/]+\/match\//);
    tidyAway(matchIdIn(page.url()));
    await theirs.close();
  });

  test("offers a stranger's seat even when my own is standing beside it", async ({ page, browser, request }) => {
    /*
     * Only one seat of a kind is worth offering, and WHICH one has to be
     * decided after the seats nobody can sit in are taken out, not before. My
     * own seat, posted a minute after an identical one of somebody else's, was
     * the one kept and then the one removed — so the screen offered to post a
     * seat with a stranger's already standing there. Narrow first, then keep
     * one of each.
     */
    const stamp = Date.now().toString(36);

    const theirs = await browser.newContext({ storageState: PLAYER_STATE });
    const posted = await theirs.request.post("/api/games/live", {
      data: { blackName: under(`Beside ${stamp}`), variant: "trapThree", moveTimeMs: Number(SEVEN_DAYS), open: true },
    });
    expect(posted.status()).toBe(201);
    tidyAway(((await posted.json()) as { id: string }).id);

    // And mine, posted after theirs, so it is the newer of the two.
    const own = await request.post("/api/games/live", {
      data: { blackName: under(`Mine ${stamp}`), variant: "trapThree", moveTimeMs: Number(SEVEN_DAYS), open: true },
    });
    expect(own.status()).toBe(201);
    tidyAway(((await own.json()) as { id: string }).id);

    await askFor(page, "trapThree");

    /*
     * Somebody else's seat, and not mine — rather than that one seat by name.
     * An earlier spec's seat of the same kind may be the one standing, and
     * naming this one would be asking the suite to run in an order it does not
     * promise.
     */
    const button = page.getByTestId("set-up-start");
    await expect(button).toContainText(/sit down with/i);
    await expect(button).not.toContainText(`Mine ${stamp}`);

    await theirs.close();
  });

  test("the seats board and the room are on My games, and both say when they are empty", async ({ page }) => {
    /*
     * On My games since 2026-09-24, beside the games the reader has going: the
     * one-line sentence that stood beside them on /games went, New game being
     * the one place a game is set up (the owner: "in Games there is a Post a Seat
     * button which seems to do a lot of what New Game does").
     */
    await page.goto("/play");
    await expect(page.getByTestId("open-games")).toBeVisible();
    await expect(page.getByTestId("here-panel")).toBeVisible();
    // And the library still leads to New game, with nothing of the sentence left on it.
    await page.goto("/games");
    await expect(page.getByTestId("nav-new-game")).toBeVisible();
    await expect(page.getByTestId("start-game")).toHaveCount(0);
  });
});
