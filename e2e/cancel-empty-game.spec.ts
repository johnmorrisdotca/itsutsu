import { expect, test } from "@playwright/test";

import { playerPath } from "../src/lib/rating/playerKey";
import { seedLadderRow } from "./members";
import { gamesMade, namesPlayedUnder } from "./tidy";

/** Every game this file makes, taken away when it finishes (`gamesMade`). */
const tidyAway = gamesMade();

/**
 * The name black plays under, which outlives the game. Only black's: white is
 * Dan, the computer player this file is about, and his standing is his own.
 */
const under = namesPlayedUnder();

/** Distinct per game, so two made in one millisecond are still two names. */
let games = 0;

/**
 * Calling off a game nothing has happened in.
 *
 * The owner found the wrong word: a game with no moves offered "Resign" as its only
 * action, and resigning means giving up something under way. Nothing was.
 *
 * The word is the small half. The substance is that it must cost nobody
 * anything — not a resignation quietly corrected afterwards, but a path that
 * never rates the game at all. That is what these check.
 */
async function emptyGameAgainstDan(request: import("@playwright/test").APIRequestContext, whiteName = "Dan") {
  games += 1;
  const stamp = `${Date.now().toString(36)}${games}`;
  const made = await request.post("/api/games/live", {
    data: {
      variant: "freestyle",
      size: 9,
      blackName: under(`Someone ${stamp}`),
      whiteName,
      opener: "black",
      rated: true,
    },
  });
  expect(made.status(), await made.text()).toBe(201);
  const made_ = (await made.json()) as { id: string; blackToken: string };
  tidyAway(made_.id);
  return made_;
}

test.describe("a game with nothing played in it", () => {
  test("is called off without a winner and without a result", async ({ request }) => {
    const game = await emptyGameAgainstDan(request);

    const off = await request.post(`/api/games/${game.id}/cancel`, {
      data: { token: game.blackToken },
    });
    expect(off.status(), await off.text()).toBe(200);

    const after = (await (await request.get(`/api/games/${game.id}`)).json()) as {
      status: string;
      winner: string | null;
      result: string;
      moveCount: number;
    };
    expect(after.status).toBe("finished");
    expect(after.winner, "calling off a game must not crown anybody").toBeNull();
    // The one thing the stored result can honestly say: it ended without one.
    expect(after.result).toBe("abandoned");
    expect(after.moveCount).toBe(0);
  });

  test("moves nobody's rating, which is the whole point of it", async ({ page, request }) => {
    /*
     * Read the opponent's figures off their own page either side of it. A
     * resignation would move them; calling off must not touch them at all.
     *
     * The page rather than an endpoint, because the page is where somebody
     * would notice. If a rating moved for a game nobody played, this is the
     * screen that would say so.
     *
     * An opponent of its own, with a standing it seeded. It read Dan's page,
     * which exists only once some other spec has finished a rated game against
     * Dan, so on a fresh database it passed or failed by which files shared its
     * shard. Adding one spec file (0.270.0) moved it first in its shard, and
     * the page answered "nothing here".
     */
    // `under` takes the name and its rows away when the file is done.
    const opponent = under(`Idle ${Date.now().toString(36)}`);
    await seedLadderRow({ name: opponent, rating: 1500, games: 3, wins: 2, losses: 1 });
    const figures = async () => {
      await page.goto(playerPath(opponent));
      await expect(page.getByTestId("player-figures")).toBeVisible();
      return page.getByTestId("player-figures").innerText();
    };

    const before = await figures();
    const game = await emptyGameAgainstDan(request, opponent);
    const off = await request.post(`/api/games/${game.id}/cancel`, {
      data: { token: game.blackToken },
    });
    expect(off.status(), await off.text()).toBe(200);

    expect(await figures(), "calling off a game moved somebody's figures").toBe(before);
  });

  test("refuses to call off a game that has a stone on it", async ({ request }) => {
    // One stone and it is a game, and a game is resigned rather than called
    // off. Checked on the server against the record, not on the page.
    const game = await emptyGameAgainstDan(request);
    const moved = await request.post(`/api/games/${game.id}/moves`, {
      data: { token: game.blackToken, row: 4, col: 4 },
    });
    expect(moved.status()).toBe(201);

    const off = await request.post(`/api/games/${game.id}/cancel`, {
      data: { token: game.blackToken },
    });
    expect(off.status(), "a played game must not be callable off").toBe(409);
  });
});
