import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { GAME_FAMILIES, boardGamesShownIn, familyOf, familyShows } from "@/lib/gomoku/families";
import { ALSO_LISTED_IN } from "@/lib/gomoku/familyShelves";
import type { RuleVariant } from "@/lib/gomoku/gomoku.types";
import { RULE_VARIANT_LIST, boardSizesFor } from "@/lib/gomoku/gomoku.constants";
import { PUZZLE_SPECS } from "@/lib/puzzles/puzzles.constants";
import { RULE_VARIANT_DISPLAY } from "@/lib/gomoku/variants.constants";

import { PUZZLE_SHELVES, ROW_FAMILIES, SET_UP_FAMILIES, defaultGameOf, familyShown, gameForFamilyClick } from "./picker";
import { MOST_GAMES_ON_A_SHELF } from "./picker.constants";

/**
 * The rules in the game picker that can be wrong invisibly.
 *
 * There is no component test setup here on purpose — "anything that needs a
 * browser is a Playwright test instead", says vitest.config.mts — so the
 * rules were lifted out of the component to where they can be asked
 * directly. Two regressions are guarded, and both have happened:
 *
 *  - A picker whose open family is state initialised from a prop is correct
 *    on the default game and wrong on every screen that arrives with a
 *    different one already chosen.
 *  - A picker where the open family and the chosen game are two separate
 *    pieces of state can show one family's games over another family's
 *    boards. That one shipped, and the owner found it in a minute.
 */
describe("which family the picker opens on", () => {
  it("opens on the family holding the chosen game, for every game there is", () => {
    /*
     * THE PRE-FILL CASE. A rematch, a challenge or a fork reaches this screen
     * with the game already decided, and thirty-two of the thirty-nine games
     * are not in the first family. Every one of them has to open on its own.
     */
    for (const variant of RULE_VARIANT_LIST) {
      const family = familyShown(variant);
      expect(family.games, `${variant} opened on "${family.title}", which does not hold it`).toContain(
        variant,
      );
    }
  });

  it("checks every family, so a passing run is about the whole row", () => {
    // If some family held no game in the list above, its row would never be
    // asserted and this suite would be quieter than it looks.
    const opened = new Set(RULE_VARIANT_LIST.map((variant) => familyShown(variant).title));
    expect([...opened].sort()).toEqual(SET_UP_FAMILIES.map((family) => family.title).sort());
  });

  it("still answers for a game the site no longer knows", () => {
    // Never null, never an empty row. A real family, with games in it.
    const family = familyShown("aGameThatWasRenamed");
    expect(family.games.length).toBeGreaterThan(0);
    expect(GAME_FAMILIES).toContain(family);
  });
});

describe("what a click on a family chooses", () => {
  it("offers every family with a game two people can play, and only those", () => {
    // Numbers, Logic puzzles, Pencil puzzles, Cards and Word games hold games for one, Party games holds no game of its own, Karakuri's casual games and Houseki's gem puzzles are set up on their own pages; the set-up screen makes games between two.
    expect(SET_UP_FAMILIES.map((family) => family.key)).toEqual(
      GAME_FAMILIES.filter((family) => !["numbers", "logic", "pencil", "cards", "table-cards", "word-games", "tables", "dice", "party", "karakuri", "houseki"].includes(family.key)).map((family) => family.key),
    );
    expect(GAME_FAMILIES.some((family) => family.key === "numbers")).toBe(true);
  });

  it("every family stands for a real game that belongs to it", () => {
    for (const family of SET_UP_FAMILIES) {
      const game = defaultGameOf(family);
      expect(family.games, `${family.title} defaults outside itself`).toContain(game);
      expect(RULE_VARIANT_DISPLAY[game], `${family.title} defaults to a game with no copy`).toBeDefined();
    }
  });

  it("the game a family stands for is the one it is named after", () => {
    /*
     * The order of `GAME_FAMILIES[n].games` is load-bearing now: the first is
     * what a click on the family lands on. These are the ones a reader would
     * expect from the chip's own words, so if somebody reorders a family this
     * fails rather than quietly landing people on Misère Five.
     */
    const expected: Record<string, string> = {
      "Five in a row": "freestyle",
      Drops: "dropFour",
      // Flips absorbed Captures on 2026-09-22 and took this title; Reversi is
      // still what the shelf is named after, with Ninuki behind it.
      "Turn and take": "reversi",
      // And Strange boards absorbed Pieces and twists, so the queue and twist
      // games sit behind the toroid rather than in front of it.
      "Strange boards": "toroidalFive",
      Checkers: "checkers",
      // Territory absorbed Connections, then the Races: Go leads it, with
      // Hex, Halma and Chinese Checkers behind it.
      "Territory and races": "go",
      "Small boards": "tictactoe",
    };
    // Every family the screen offers is named, so a new one cannot slip past with no opinion.
    expect(Object.keys(expected).sort()).toEqual(SET_UP_FAMILIES.map((family) => family.title).sort());
    for (const family of SET_UP_FAMILIES) {
      expect(defaultGameOf(family), `${family.title}`).toBe(expected[family.title]);
    }
  });

  it("choosing a family moves the game, which is what the bug was", () => {
    /*
     * Hex to Drops: the click has to land on Drop Four, or the boards go on
     * offering Hex's 11, 13 and 19 under a row of drop games.
     */
    const drops = GAME_FAMILIES.find((family) => family.title === "Drops");
    expect(gameForFamilyClick(drops!, "hex")).toBe("dropFour");
    const flips = GAME_FAMILIES.find((family) => family.title === "Turn and take");
    expect(gameForFamilyClick(flips!, "hex")).toBe("reversi");
  });

  it("but a click on the family you are already in changes nothing", () => {
    /*
     * Null, not "freestyle". Somebody on Renju who taps the lit chip has not
     * asked to be moved to Gomoku, and a change fired here would be a second
     * pass through `applyRulesChange` and another chance to lose their board.
     */
    const five = GAME_FAMILIES.find((family) => family.title === "Five in a row");
    expect(gameForFamilyClick(five!, "renju")).toBeNull();
    expect(gameForFamilyClick(five!, "freestyle")).toBeNull();
  });

  it("lands every game on its own family without moving, and every other family with one click", () => {
    /*
     * The whole grid, both ways round: from any game, clicking a family that
     * shows it — its home, or a shelf it is listed on — is a no-op, and
     * clicking any other family lands inside that other one. Either way the
     * family shown after the click is the one clicked. This is the property the
     * two-sources-of-truth bug broke.
     */
    for (const variant of RULE_VARIANT_LIST) {
      for (const family of SET_UP_FAMILIES) {
        const next = gameForFamilyClick(family, variant);
        if (familyShows(family, variant)) {
          expect(next, `${variant} in ${family.title} should not move`).toBeNull();
          expect(familyShown(variant, family.key).title).toBe(family.title);
        } else {
          expect(family.games, `${variant} -> ${family.title} landed outside it`).toContain(next);
          expect(familyShown(next as string, family.key).title).toBe(family.title);
        }
      }
    }
  });

  it("treats a game it does not know as being in no family, so any click moves", () => {
    for (const family of GAME_FAMILIES) {
      expect(gameForFamilyClick(family, "aGameThatWasRenamed")).toBe(defaultGameOf(family));
    }
  });
});

describe("a game on two shelves", () => {
  const guests = Object.entries(ALSO_LISTED_IN) as [RuleVariant, readonly { family: string }[]][];

  it("has at least one, so the cases below are about something", () => {
    expect(guests.length).toBeGreaterThan(0);
  });

  it("stays on the shelf it was picked from, without moving the game", () => {
    /*
     * The owner: a family is a way of finding a game. Somebody who opened Small
     * boards and picked Mini Reversi is still reading Small boards, and a tap
     * on it again has not asked for Tic-tac-toe.
     */
    for (const [variant, listings] of guests) {
      for (const listing of listings) {
        const shelf = GAME_FAMILIES.find((family) => family.key === listing.family)!;
        // Only a shelf this screen shows can be picked from here; Party games is set up from each game's own page.
        if (!SET_UP_FAMILIES.includes(shelf)) continue;
        expect(gameForFamilyClick(shelf, variant), `${variant} on ${shelf.title}`).toBeNull();
        expect(familyShown(variant, shelf.key).key, `${variant} on ${shelf.title}`).toBe(shelf.key);
      }
    }
  });

  it("opens on its home when nothing was clicked, and whenever the family clicked does not show it", () => {
    for (const [variant] of guests) {
      const home = familyOf(variant)!;
      expect(familyShown(variant).key).toBe(home.key);
      for (const family of GAME_FAMILIES.filter((one) => !familyShows(one, variant))) {
        // The old bug's shape: a family open over a game it does not hold. It cannot come back.
        expect(familyShown(variant, family.key).key, `${variant} browsing ${family.title}`).toBe(home.key);
      }
    }
  });
});

/*
 * THE SET-UP SCREEN KEEPS ONE HEIGHT, AND THESE ARE THE TWO COUNTS IT IS
 * BUILT FOR. The owner, 2026-09-24: "We cannot have the heights change in Mobile or
 * Desktop… We need to plan for 4 boards with predictable height." The rows the
 * games' panel keeps (`PICK_GAMES_PANEL`) are counted for the largest shelf,
 * and the sizes' grid has four places. A ninth game on a shelf or a fifth size
 * would not break the screen — it would make it grow for that one game, which
 * is the fault this was built to end — so either fails here, where the fix is
 * a decision about the catalogue and not a pixel.
 */
describe("what the set-up screen keeps room for", () => {
  it(`no family shows more than ${MOST_GAMES_ON_A_SHELF} games`, () => {
    for (const family of ROW_FAMILIES) {
      const shown = PUZZLE_SHELVES.includes(family) ? family.games.length : boardGamesShownIn(family).length;
      expect(shown, family.title).toBeLessThanOrEqual(MOST_GAMES_ON_A_SHELF);
    }
  });

  it("no game offers more than four boards", () => {
    for (const variant of RULE_VARIANT_LIST) expect(boardSizesFor(variant).length, variant).toBeLessThanOrEqual(4);
  });

  it("no puzzle offers more than four sizes, and every one it offers can be made", () => {
    for (const [kind, spec] of Object.entries(PUZZLE_SPECS)) {
      expect(spec.offered.length, kind).toBeLessThanOrEqual(4);
      for (const size of spec.offered) expect(spec.sizes, `${kind} offers ${size}`).toContain(size);
      expect(spec.offered, `${kind} opens on a size it offers`).toContain(spec.defaultSize);
    }
  });
});

/*
 * ONE LIST OF FAMILIES, WHEREVER A GAME IS CHOSEN. The owner, 2026-09-24, with the
 * old "post a seat" form's dropdown open on /games: "the Dropdown doesn't even
 * reflect the correct 8 sections! we need tests for that." That form built its
 * own list — board-game families only, grouped its own way — beside the set-up
 * screen's row of families, and nothing compared the two. It is gone, New game
 * being the one place a game is set up; these hold the row to the catalogue,
 * and fail the build if a second chooser grows its own list again.
 */
/** The shape the old form had: an <optgroup> per family, labelled with the family and listing its games. */
const GROUPS_GAMES_BY_FAMILY = (source: string) => /<optgroup/.test(source) && /family\.(title|games|kanji)/.test(source);

describe("every chooser shows the catalogue's families", () => {
  it("the set-up screen's row is every family in GAME_FAMILIES, in its order, but those kept off it with a reason", () => {
    expect(ROW_FAMILIES.map((family) => family.title)).toEqual(
      GAME_FAMILIES.filter((family) => family.notOnSetUp === undefined).map((family) => family.title),
    );
    for (const family of GAME_FAMILIES.filter((one) => one.notOnSetUp !== undefined)) {
      expect(family.notOnSetUp!.length, `${family.title} is kept off the set-up screen without saying why`).toBeGreaterThan(20);
    }
  });

  it("no component groups games into a dropdown of its own", () => {
    const files = readdirSync("src", { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".tsx"))
      .map((entry) => join(entry.parentPath, entry.name));
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      // A dropdown grouped by family: an <optgroup> drawn per family, whoever built the list it was handed.
      expect(GROUPS_GAMES_BY_FAMILY(source), `${file} groups games into a dropdown of its own; choose a game with GamePicker`).toBe(false);
    }
  });
});
