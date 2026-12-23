/** Where the signed-in cookies from `auth.setup.ts` are kept. */
export const ADMIN_STATE = ".auth/admin.json";
export const PLAYER_STATE = ".auth/player.json";
/** An embed token minted by the setup, for the embed specs to use. */
export const EMBED_TOKEN_FILE = ".auth/embed.json";

import { expect, type APIRequestContext, type Locator, type Page, type Request } from "@playwright/test";

import { UNRATED_BELOW } from "../src/lib/rating/elo";
import { FAMILY_FOLD_KEYS } from "../src/lib/catalogue/familyFolds";

/**
 * The page's tab strip holds exactly these tabs, named by their keys
 * (`data-tab`), each once and nothing else.
 *
 * Named rather than counted. A player's page grew an XP tab in 0.197.0 and
 * four specs that counted tabs went red saying "expected 3, got 4" — a
 * number that says something changed and not what. A list of keys says which
 * tab arrived, and the next one has to be written here on purpose. Order is
 * left out: which chapter comes first depends on whether somebody has played
 * here, which is a fact about the database rather than the page.
 */
export async function expectTabs(page: Page, keys: readonly string[]) {
  await expect(page.getByTestId("tab"), `the tabs were meant to be ${keys.join(", ")}`).toHaveCount(keys.length);
  for (const key of keys) {
    await expect(page.locator(`[data-testid="tab"][data-tab="${key}"]`), `no "${key}" tab`).toHaveCount(1);
  }
}

/** Column letters as the board labels them, with "I" skipped as in go. */
const COLUMN_LETTERS = "ABCDEFGHJKLMNOPQRSTUVWXYZ";

/**
 * Clicks an intersection by its board coordinates.
 *
 * Tests address the board the way a player reads it — "H8" — rather than by
 * grid index, so a spec still says what it means if the DOM changes.
 */
export async function playAt(page: Page, size: number, row: number, col: number) {
  const name = `${COLUMN_LETTERS[col]}${size - row}`;
  await page.getByRole("button", { name: new RegExp(`^${name}, empty$`) }).click();
  await submitIfPending(page);
}

/**
 * PRESSES SUBMIT WHERE A MOVE IS WAITING TO BE SENT.
 *
 * A live board shows a move before it sends it (`pendingMove.ts`): the stone
 * goes down, and nothing leaves the browser until Submit. Every spec that
 * clicks a live board therefore has to press it, exactly as a reader does —
 * and this is where that press lives, so the suite drives the real control
 * rather than reaching round it. On a board with no preview (the practice
 * board, or a member who turned it off) the button never appears, and this
 * returns after a short look.
 *
 * The wait is short because the preview is local state, drawn in the same
 * React commit as the click: it is either there within a frame or it is not
 * this kind of board. `e2e/move-preview.spec.ts` is where the preview itself
 * is tested; everywhere else it is simply pressed through.
 */
export async function submitIfPending(page: Page) {
  const submit = page.getByTestId("pending-move-submit");
  const shown = await submit.waitFor({ state: "visible", timeout: 800 }).then(() => true, () => false);
  if (shown) await submit.click();
}

/** Plays a run of stones for one colour, interleaving the opponent elsewhere. */
export async function playSequence(
  page: Page,
  size: number,
  moves: [number, number][],
) {
  for (const [row, col] of moves) {
    await playAt(page, size, row, col);
  }
}

/** A game where black makes five along row 7 while white answers on row 0. */
export function winningSequence(): [number, number][] {
  const moves: [number, number][] = [];
  for (let i = 0; i < 5; i += 1) {
    moves.push([7, 3 + i]);
    if (i < 4) moves.push([0, i]);
  }
  return moves;
}

/**
 * Opens the Advanced settings block. The awareness, hint and rule toggles live
 * behind a `<details>`, so a spec has to open it before it can reach them.
 */
export async function openAdvanced(page: Page) {
  await openSetup(page);
  const summary = page.getByText(/^Advanced/);
  // The details that holds the Advanced summary, not whichever details comes first on the page.
  // The innermost details holding the summary: the set-up wraps it, and is not it.
  const details = page.locator("details", { has: summary }).last();
  if (!(await details.evaluate((node: HTMLDetailsElement) => node.open))) {
    await summary.click();
  }
}

/**
 * Opens the play page's set-up, which folds away once a stone is down. The
 * settings and appearance controls live inside it, so a test that changes
 * them mid-game reveals it first, the way a player would.
 */
export async function openSetup(page: Page) {
  const setup = page.getByTestId("game-setup");
  /*
   * Waited for, not counted.
   *
   * The panel is rendered in the browser, so a spec that arrives and counts
   * finds nothing — and this used to READ that as "this page has no set-up"
   * and return quietly. It was harmless while the panel stood open of its own
   * accord: losing the race cost nothing, because there was nothing to open.
   * Folded, losing the race leaves every control in the DOM and invisible,
   * and the spec fails several lines later on a select it cannot see.
   *
   * A page genuinely without a set-up is still allowed, which is what the
   * catch is for; it just has to be told apart from a page that has not
   * finished arriving.
   */
  try {
    await setup.waitFor({ state: "attached", timeout: 5_000 });
  } catch {
    return;
  }
  const open = await setup.evaluate((element) => (element as HTMLDetailsElement).open);
  // The panel's own summary, not any summary inside it: the settings grew an
  // Advanced section of their own, which is a second <details> under this one.
  if (!open) await setup.locator("> summary").click();
  /*
   * And say so if it did not open. This used to be a no-op — the panel stood
   * open until somebody moved, so the click never ran and never had to work.
   * Folded from the start, a click that misses leaves every control in the
   * DOM and invisible, and the spec fails several lines later complaining
   * about a select, which is a long way from where the trouble is.
   */
  await expect(setup, "the set-up panel would not open").toHaveJSProperty("open", true);
}

/**
 * Opens the lobby.
 *
 * It waits for nothing, because there is nothing on it to wait for any more:
 * the one-line sentence with the selects in it has gone, and what stands in
 * its place is a link, which works before any script does.
 *
 * The RACE has not gone, it has moved — to the screen that settles a game.
 * See `openSetUpPage`, which is where that comment now lives, because that is
 * where the controls now live.
 */
export async function openGamesPage(page: Page) {
  await page.goto("/games");
}

/**
 * Opens the screen that settles a game and waits until it is listening.
 *
 * Its selects are server-rendered, so they are real controls before React has
 * attached anything to them — and a choice made in that window is dropped: the
 * state never hears it, and the next render puts the select back. A person
 * cannot lose that race. A test that opens the page and chooses in the same
 * breath loses it whenever the page is a little slow, and then fails somewhere
 * else entirely — "started on 9×9 when I chose 19×19", which reads as a bug in
 * the board and is a bug in the clock. Three specs chased that before the page
 * grew somewhere to say it was ready; do not let the fourth be this one.
 *
 * `slug` names a game where the address already does; leave it out for the
 * screen where the game is still to be chosen.
 */
export async function openSetUpPage(page: Page, slug?: string) {
  await page.goto(slug === undefined ? "/games/new" : `/games/${slug}/new`);
  await ready(page, "set-up-game");
}

/**
 * Chooses a game on the set-up screen, the way a reader does.
 *
 * The dropdown here became two rows — all eleven families along the top,
 * the open family's games underneath — so choosing is browsing to the
 * family and then picking the game. This walks the families until the game
 * appears, which is exactly the act it is standing in for, rather than
 * reaching past the control to the state behind it. See GamePicker.tsx.
 *
 * Nothing is clicked when the game is already on screen, so the common
 * case is one click and the spec is not pretending to browse.
 */
export async function chooseGame(page: Page, variant: string) {
  const card = page.locator(`[data-testid="set-up-variant"][data-variant="${variant}"]`);
  if ((await card.count()) === 0) {
    const families = page.getByTestId("set-up-family");
    const many = await families.count();
    for (let at = 0; at < many; at += 1) {
      await families.nth(at).click();
      if ((await card.count()) > 0) break;
    }
  }
  await card.click();
  await expect(card).toHaveAttribute("data-chosen", "true");
}

/**
 * Opens the drawer holding the opening, resigning, the clock, the ratings and
 * the opponent.
 *
 * Those five are folded behind a line saying what they currently are, because
 * the game and board pictures put the Start button below an iPad's fold —
 * see MoreSettings.tsx for the measurement. A spec that wants one of them has
 * to open it, the way a reader does.
 *
 * Idempotent, and it waits for what it opened: a `<details>` already open
 * would otherwise be closed by a second click, which is the kind of failure
 * that reads as the control being broken.
 *
 * IT WAITS ON THE CLOCK RATHER THAN ON THE OPPONENT. It waited on the opponent
 * first, which is right about the drawer's contents on most screens and wrong
 * about one: a FORK is against whoever was in the game it came from — the route
 * reads that off the seats — so that screen offers no opponent at all, and a
 * helper waiting for one would time out on a page that was working. The clock is
 * in the drawer on every setup screen there is.
 */
export async function openMoreSettings(page: Page) {
  /*
   * TWO SHAPES, AND THIS OPENS EITHER. Beside a board the rules are behind a
   * `<details>` drawer. On the set-up screen they are a folded group whose row
   * prints what is chosen — "Free opening · Resigning allowed · No clock ·
   * Rated" — which is how that screen fits a phone. A spec that wants the
   * clock select taps the row, the way a reader does.
   */
  const drawer = page.getByTestId("more-settings");
  if ((await drawer.count()) > 0) {
    const shut = await drawer.evaluate((el) => (el as HTMLDetailsElement).open === false);
    if (shut) await page.getByTestId("more-settings-open").click();
  }
  await openRulesGroup(page);
  /*
   * AND THE HANDICAP GROUP, which is folded on the set-up screen too. Twelve
   * specs call this helper meaning "show me the set-up screen's settings", and
   * half of them then reach for a handicap or a head start — so it opens both
   * groups rather than making each of them remember which group a control is
   * in. It is still idempotent and still silent where a group is not there.
   */
  await openHandicapGroup(page);
  await expect(page.getByTestId("shared-rules-move-time")).toBeVisible();
}

/**
 * Presses Begin on the set-up screen, and Begin again on the doorstep where
 * that press led to one.
 *
 * The set-up screen states the whole game — every rule on its own folded row,
 * the seating in a sentence over the button — and writes it, so for an
 * ordinary game this is one press and the next thing is a board. That is the
 * doorstep ticket's promise kept on one screen: "show the settings before the
 * board, as the board means we're playing."
 *
 * THE DOORSTEP IS STILL REACHED for a seat SOMEBODY ELSE posted, where the
 * rules being agreed to are theirs. A spec is not usually asking for that and
 * cannot easily tell in advance whether the database has a matching seat on
 * it, so this waits briefly and presses again if it is there.
 *
 * It waits on the doorstep's own marker before that second press, and that is
 * not politeness: Begin is a server-rendered button before React attaches, so
 * a click in that window does nothing at all and the spec fails several lines
 * later complaining about a board.
 *
 * A spec about the doorstep ITSELF should not use this — see e2e/doorstep.spec.ts,
 * which reaches it by a posted seat and asserts what stands between.
 */
export async function startAndBegin(page: Page) {
  /*
   * ONE PRESS, EITHER WAY, since 2026-09-22. Begin makes your own game, or
   * sits you down at a stranger's seat that matches exactly what you chose —
   * both land on the board. The doorstep is only reached cold now, from the
   * waiting room, which is what e2e/doorstep.spec.ts drives.
   *
   * `data-press` is still read and still worth it: a spec that seeded a seat
   * on purpose can ask which of the two the press was, and the answer has to
   * be read BEFORE the click, because the board rewrites its own address the
   * moment it hydrates.
   */
  const button = page.getByTestId("set-up-start");
  await button.getAttribute("data-press");
  await button.click();
}

/**
 * Opens the rules beside a board, which are folded.
 *
 * The panel is one line plus a disclosure now. It was a form for a game nobody
 * had answered and a column of nine labelled rows for everybody else, and the owner's
 * word for that was "that Game board with all the settings on the side" — the
 * rules are agreed on the doorstep before the game is written, so the board says
 * what they are and does not lay them all out.
 *
 * A spec that wants one of those rows opens the drawer, the way a reader does.
 * Its own helper rather than `openMoreSettings`, because that one waits on a
 * CONTROL — the clock select — and there is no control here to wait on.
 */
export async function openBoardRules(page: Page) {
  const panel = page.getByTestId("shared-rules");
  const drawer = panel.getByTestId("more-settings");
  const shut = await drawer.evaluate((el) => (el as HTMLDetailsElement).open === false);
  if (shut) await panel.getByTestId("more-settings-open").click();
  await expect(page.getByTestId("rules-statement")).toBeVisible();
}

/** Chooses a board on the set-up screen. The blocks are radios; this presses one. */
export async function chooseBoard(page: Page, size: number | string) {
  const block = page.locator(`[data-testid="set-up-size"][data-size="${size}"]`);
  await block.click();
  await expect(block).toHaveAttribute("data-chosen", "true");
}

/**
 * The board the set-up screen is currently on.
 *
 * A locator rather than a value, so a spec asserts against something that
 * is ON the page — `toHaveCount(0)` on this says no board is chosen, which
 * is a different claim from "the picker is absent" and both get made.
 */
export function chosenBoard(page: Page) {
  return page.locator('[data-testid="set-up-size"][data-chosen="true"]');
}

/**
 * The opening, the rating and the opponent on the set-up screen are tiles now,
 * the way the game and the board are — radios inside labels — so a spec
 * presses the tile a reader presses and reads which one came on, rather than
 * setting a select's value. All three are inside the More settings drawer:
 * call `openMoreSettings` first.
 *
 * Each `choose…` checks the tile it pressed is the chosen one, so a press that
 * landed before the page was listening fails here rather than three lines on.
 */
/**
 * OPENS A SETTLED CHOICE THAT HAS FOLDED ITSELF AWAY.
 *
 * The set-up screen folds each choice down to what it is once it has one, and
 * opens it again on a press of Change — see `SetUpFold`. A spec that wants to
 * CHANGE something therefore presses the same thing a reader presses, rather
 * than reaching past the fold to a control nobody can see.
 *
 * Idempotent and silent about folds that are not there: a fold only exists
 * where a choice is settled, so "there is nothing to open" is an ordinary
 * answer and not a failure.
 */
export async function openChoice(page: Page, testId: string, group?: string) {
  const fold = group === undefined
    ? page.getByTestId(testId)
    : page.locator(`[data-testid="${testId}"][data-group="${group}"]`);
  const many = await fold.count();
  for (let at = 0; at < many; at += 1) {
    const one = fold.nth(at);
    if ((await one.getAttribute("data-open")) === "true") continue;
    await one.getByTestId(`${testId}-change`).click();
    await expect(one).toHaveAttribute("data-open", "true");
  }
}

/**
 * THE GAME'S ID OUT OF A MATCH ADDRESS, however that address is spelled.
 *
 * /games/<game>/match/<id> and /games/<game>/match/<id>/<move> are the same
 * game, and which one a spec is looking at depends on whether the board has
 * hydrated and named the position yet — see `GameView`'s `replaceState`. So
 * the last segment is not the id, and `url.split("/").pop()` reads "0" for
 * every game that has just been made.
 */
export function matchIdIn(url: string): string {
  const after = url.split("/match/")[1] ?? "";
  return after.split("/")[0].split("?")[0];
}

/** Every opponent list opened, for a spec hunting a particular person or program. */
export async function openOpponentLists(page: Page) {
  await openChoice(page, "set-up-opponent-fold");
}

/**
 * The GROUP a choice lives in, opened first.
 *
 * The set-up screen folds twice over: the rules group and the handicap group
 * are folded rows of their own, and the opening, the ratings and the
 * restrictions are folds INSIDE them. A fold's children are `hidden` rather
 * than unmounted, so reaching for an inner one while the outer is shut finds a
 * control nobody can see and fails on visibility, several lines from the
 * cause. A reader opens the group and then the choice; so does a spec.
 */
export async function openRulesGroup(page: Page) {
  await openChoice(page, "set-up-rules");
}

export async function openHandicapGroup(page: Page) {
  await openChoice(page, "set-up-handicap-group");
}

export async function chooseOpening(page: Page, opening: string) {
  await openRulesGroup(page);
  await openChoice(page, "set-up-opening-fold");
  const tile = page.locator(`[data-testid="set-up-opening"][data-opening="${opening}"]`);
  await tile.click();
  await expect(tile).toHaveAttribute("data-chosen", "true");
}

/** The opening tile that is chosen — at a game with one opening, the one tile, checked like any chosen one. */
export function chosenOpening(page: Page) {
  return page.locator('[data-testid="set-up-opening"][data-chosen="true"]');
}

/** Presses Rated or Friendly. */
export async function chooseRated(page: Page, rated: boolean) {
  await openRulesGroup(page);
  await openChoice(page, "set-up-rated-fold");
  const tile = page.locator(`[data-testid="set-up-rated"][data-rated="${rated ? "rated" : "friendly"}"]`);
  await tile.click();
  await expect(tile).toHaveAttribute("data-chosen", "true");
}

/** The rating tile that is chosen: `data-rated` is "rated" or "friendly". */
export function chosenRated(page: Page) {
  return page.locator('[data-testid="set-up-rated"][data-chosen="true"]');
}

/** Presses an opponent by the value it holds: "anyone", `m:<member id>` or `c:<program id>`. */
export async function chooseOpponent(page: Page, value: string) {
  await openOpponentLists(page);
  const tile = page.locator(`[data-testid="set-up-opponent"][data-opponent="${value}"]`);
  await tile.click();
  await expect(tile).toHaveAttribute("data-chosen", "true");
}

/** The opponent tile that is chosen: its `data-opponent` is the value the choice holds. */
export function chosenOpponent(page: Page) {
  return page.locator('[data-testid="set-up-opponent"][data-chosen="true"]');
}

/**
 * The value of a program this game offers, found by what its tile says it is
 * rather than by name or position — the grades are copy and the order is the
 * page's business. Waits for the tile, so it is never asked of a drawer that
 * has not opened yet.
 */
export async function aComputerOpponent(page: Page, nth = 0): Promise<string> {
  await openOpponentLists(page);
  const tile = page.locator('[data-testid="set-up-opponent"][data-computer="true"]').nth(nth);
  await expect(tile, "the setup screen offers no computer player here").toBeVisible();
  return (await tile.getAttribute("data-opponent")) as string;
}

/**
 * The page holding the games somebody has going.
 *
 * Its own page now, split out of the lobby: /games starts a game, /play
 * lists the ones you are playing. A spec that wants a queue wants this one.
 */
export async function openMyGamesPage(page: Page) {
  await page.goto("/play");
}

/**
 * Waits for one server-rendered panel to say the browser has taken it over.
 * See `useHydrated` for what the mark means and why a panel needs one.
 */
export async function ready(page: Page, testId: string) {
  await expect(page.getByTestId(testId)).toHaveAttribute("data-ready", "true");
}

/**
 * A NEW MEMBER IS ASKED THEIR AGE BAND BEFORE ANYTHING ELSE, on the welcome,
 * with the name question behind it. A spec about what comes after answers it
 * the way a reader does — a tile and Save — as 18 or over, and waits for the
 * question to go. `age-band.spec.ts` is where the question itself is tested.
 */
export async function answerAgeBand(page: Page) {
  await ready(page, "age-band-form");
  await page.locator('[data-testid="age-band-option"][data-band="18_plus"]').click();
  await page.getByTestId("age-band-save").click();
  await expect(page.getByTestId("age-band-form")).toHaveCount(0);
}

/**
 * The same wait, against a control a spec has already narrowed down.
 *
 * `ready` asks the whole page for a test id, which is exactly right for a
 * panel there is one of. It is wrong for the controls that come one per ROW —
 * resigning a game in the queue, taking an open seat, answering an offer —
 * where a page-wide `getByTestId` is a strict-mode violation rather than a
 * wait. Those carry the mark on themselves, and this is how to read it:
 *
 *     await readyHere(row.getByTestId("resign"));
 *     await row.getByTestId("resign").click();
 *
 * Its own function rather than an overload of `ready`, because the two say
 * different things — one is "this page is listening", the other is "this
 * button is" — and the marker's spelling still lives in one place.
 */
export async function readyHere(control: Locator) {
  await expect(control).toHaveAttribute("data-ready", "true");
}

/**
 * Plays enough rated games under two names for the winner's tier to settle,
 * and returns nothing but the fact that it did.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * WHY FOUR AND NOT ONE, WHICH IS THE WHOLE POINT OF THIS HELPER
 * ─────────────────────────────────────────────────────────────────────────
 *
 * A page shows a dash where a rating is not worth printing yet, and
 * `elo.ts` says what "yet" means: fewer than `UNRATED_BELOW` rated games is
 * the `unrated` tier, and `ratingShown` answers null for one. That is a
 * deliberate rule with its reasoning written beside it — a rating nobody has
 * earned is not a rating of 1600, it is silence.
 *
 * Two specs were written before that rule and asserted a number after ONE
 * rated game, so both had been red on every fresh database since 0.157.0.
 * The site was right and the specs were stale. They play four now, which is
 * the number the rule names rather than a number somebody picked, so raising
 * the bar to five moves this with it.
 *
 * PLAYED, NOT SEEDED. What both specs are about is that finishing a shared
 * game RATES the people in it, so writing the rating rows directly would be
 * asserting a fixture. Each game is created and resigned through the API,
 * exactly as the one game before it was.
 *
 * The winner takes every game, so the pair end either side of the starting
 * figure and "the winner is above the person they beat" is a statement the
 * caller can make. The exact numbers are not: they follow from K, the
 * rounding and the order, and a spec that wrote them down would fail the day
 * any of the three was tuned.
 */
export async function playRatedGames(
  request: APIRequestContext,
  {
    winner,
    loser,
    games = UNRATED_BELOW,
    variant = "freestyle",
    size = 9,
  }: { winner: string; loser: string; games?: number; variant?: string; size?: number },
): Promise<void> {
  for (let played = 0; played < games; played += 1) {
    const started = await request.post("/api/games/live", {
      data: { blackName: winner, whiteName: loser, size, variant },
    });
    expect(started.status(), `game ${played + 1} of ${games} was not created`).toBe(201);
    const game = (await started.json()) as { id: string; whiteToken: string };
    /*
     * Given up by white, because resignation is the one finish that rates a
     * shared game — and a game at one screen is filed and never rated, since
     * the site cannot tell who was really playing it.
     */
    const gaveUp = await request.post(`/api/games/${game.id}/resign`, {
      data: { token: game.whiteToken },
    });
    expect(gaveUp.status(), `game ${played + 1} of ${games} was not resigned`).toBe(200);
  }
}

/** How many rated games `playRatedGames` plays, for the counts a spec asserts. */
export const RATED_TO_SETTLE = UNRATED_BELOW;

/**
 * Every page error, collected. A React error boundary can swallow a throw and
 * leave a plausible-looking page behind, so asserting on what is visible is
 * not enough — the console and the page's own errors are the evidence.
 *
 * Also how a hydration mismatch gets caught. React does not fail a test when
 * the server's markup does not match the client's — it redraws the tree and
 * reports the mismatch as both a `console.error` and a thrown `pageerror`, so
 * nothing is red unless something is watching for either. Attach this before
 * the `page.goto` whose hydration you care about; a call after the navigation
 * has already started can miss the message.
 */
export function watchForCrashes(page: Page): string[] {
  const crashes: string[] = [];
  page.on("pageerror", (error) => crashes.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const text = message.text();
    // Next prints its own dev overlay noise; a real throw shows up either way.
    if (text.includes("Failed to load resource")) return;
    crashes.push(`console: ${text}`);
  });
  return crashes;
}

/**
 * A puzzle seed no other run has used, for a spec that leaves its puzzle
 * unfinished. An unfinished puzzle is kept on the account and opens where it
 * was left, so two specs sharing a fixed seed would meet each other's grid.
 */
export function freshPuzzleSeed(): number {
  return 100_000 + Math.floor(Math.random() * 800_000);
}

/**
 * Opens Advanced at the bottom of a finished game's replay, where Play from
 * move N is kept (`ReplayAdvanced`). It is a `<details>`, so it opens without
 * waiting on anything but the page; the replay's marker is waited on anyway,
 * because the move it offers is the scrubber's, which React owns.
 */
export async function openReplayAdvanced(page: Page) {
  await ready(page, "game-replay");
  const advanced = page.getByTestId("replay-advanced");
  if ((await advanced.getAttribute("open")) === null) await advanced.locator("summary").click();
}

/**
 * Whether a request is Next's own link prefetch: a production build sends one
 * for every link that scrolls into view, and the dev server never does. It is
 * never the act a spec that counts requests is watching, so those specs leave
 * it out — the suite runs against the production build (`E2E_SERVER=start`).
 */
export function isPrefetch(request: Request): boolean {
  const headers = request.headers();
  return headers["next-router-prefetch"] === "1" || headers["next-router-segment-prefetch"] !== undefined;
}

/**
 * Sets "Include worldwide" (`RecordScopeBar`) to the scope asked for: ticked
 * counts every site (`everywhere`), unticked this site only (`here`). One box,
 * so pressing it when it already says the answer would take the answer away;
 * this presses only when it must, and waits for the page to say it.
 */
export async function countScope(page: Page, scope: "everywhere" | "here") {
  const bar = page.getByTestId("record-scope");
  await expect(bar).toBeVisible();
  if ((await bar.getAttribute("data-scope")) !== scope) await bar.getByTestId("include-worldwide").click();
  await expect(page.getByTestId("record-scope")).toHaveAttribute("data-scope", scope);
}

/**
 * Forgets which families this reader keeps open on /games (`familyFolds.ts`),
 * so the Families tab opens as it does for somebody who never pressed one: the
 * first family open, the rest shut. The suite's operator is one account across
 * every spec, and a family one spec opened stays open for the next — which is
 * the feature working, and a spec about the default has to start from it.
 */
export async function forgetFamilyFolds(page: Page) {
  const forgotten = await page.request.patch("/api/me", {
    data: { preferences: Object.fromEntries(FAMILY_FOLD_KEYS.map((key) => [`familyOpen.${key}`, null])) },
  });
  expect(forgotten.ok(), "the operator's family folds could not be forgotten").toBe(true);
}

/**
 * Forgets the language this member chose, so the browser's own is what answers.
 *
 * The suite's operator is one account across every spec, and a spec that chooses a language in the account menu
 * (`account-menu.spec.ts` chooses 日本語 and back) leaves the choice on the account, where it outranks the browser's
 * `Accept-Language` (`currentLocale`: what was just chosen, then the account, then the cookie, then the browser). A spec
 * that is about a browser asking for Japanese has to start from a member who never chose, whichever shard it falls in.
 */
export async function forgetLanguage(page: Page) {
  const forgotten = await page.request.patch("/api/me", { data: { preferences: { language: null } } });
  expect(forgotten.ok(), "the operator's chosen language could not be forgotten").toBe(true);
}

/**
 * A family on the Families tab opened, and its games arrived. A family that is shut when the page is drawn does not carry
 * its games: they are asked for when it is first opened (`FamilyFold`), so a spec that reads a card in one opens it first.
 */
export async function openFamily(page: Page, key: string) {
  const family = page.locator(`[data-testid="lobby-family"][data-family="${key}"]`);
  // Pressed only once the page has hydrated: a press before then is lost.
  await expect(family).toHaveAttribute("data-ready", "true");
  if (!(await family.evaluate((details) => (details as HTMLDetailsElement).open))) await family.locator("summary").click();
  await expect(family.getByTestId("family-loading")).toHaveCount(0);
  await expect(family.getByTestId("family-failed")).toHaveCount(0);
  return family;
}

/** Every family on the Families tab opened, each with its games (`openFamily`). */
export async function openEveryFamily(page: Page) {
  const keys = await page.locator('[data-testid="lobby-family"]').evaluateAll((families) => families.map((family) => family.getAttribute("data-family")!));
  for (const key of keys) await openFamily(page, key);
}
