import { translatorFor } from "@/lib/i18n/translations";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { MY_GAME_GROUPS, shownGroup } from "@/lib/history/myGames";

import { myGamesCopy } from "./mine.copy";

const MY_GAMES_COPY = myGamesCopy(translatorFor("en"));

/**
 * "14 · SHOWING 5" HAS TO LEAD TO THE OTHER NINE.
 *
 * The cap on each group of /play was a display cap with nothing behind it: the
 * heading claimed fourteen and there was no way to reach nine of them. That is
 * the Nothing Is A Dead End rule about a count, one layer in — the number is not
 * a link to a filtered page here, because the games it counts are on this page
 * and nowhere else, so the way to them has to be on this page too.
 *
 * WHY THIS IS A SOURCE CHECK RATHER THAN A BROWSER ONE, said plainly. The link
 * only appears on a group that is OVER its cap — six finished games, or
 * twenty-one waiting on you — and no account on a development database has that.
 * A browser spec would have to play six games out to see it, and a spec that
 * quietly skipped instead would report green while checking nothing, which
 * AGENTS.md counts ten of already. So the pure decision is tested for real
 * below, and the wiring that carries it is checked in the shape this codebase
 * already checks .tsx files with.
 */

// The queue and its panels, read as one: the panel moved to its own file when /play became tabs.
const LIST = ["MyGamesList.tsx", "MyGamesGroup.tsx"].map((file) => readFileSync(join(process.cwd(), "src/components/mine", file), "utf8")).join("\n");
const PAGE = readFileSync(join(process.cwd(), "src/app/(site)/play/page.tsx"), "utf8");

describe("opening a capped group", () => {
  /*
   * THE DECISION ITSELF, against the real function. Opened means the cap is the
   * length, so `hidden` falls to nought and the heading stops saying "showing" —
   * which is the whole visible behaviour.
   */
  it("shows everything and hides nothing once the cap is the length", () => {
    const games = Array.from({ length: 14 }, (_, index) => index);

    const capped = shownGroup(games, 5);
    expect(capped.items).toHaveLength(5);
    expect(capped.total).toBe(14);
    expect(capped.hidden).toBe(9);

    const opened = shownGroup(games, games.length);
    expect(opened.items).toHaveLength(14);
    expect(opened.total).toBe(14);
    expect(opened.hidden).toBe(0);
    // In order, and the same games — opening is not a different list.
    expect(opened.items.slice(0, 5)).toEqual(capped.items);
  });

  it("says the total in the link, matching the number the heading just claimed", () => {
    expect(MY_GAMES_COPY.showAll(14)).toContain("14");
    expect(MY_GAMES_COPY.showing(5)).toContain("5");
    expect(MY_GAMES_COPY.showFewer.trim()).not.toBe("");
  });

  it("the address carries the group, so an opened group can be linked and reloaded", () => {
    expect(PAGE).toMatch(/asked\.all/);
    expect(PAGE).toMatch(/showAll=\{/);
    expect(LIST).toMatch(/href=\{`\/play\?all=\$\{group\}`\}/);
  });

  /*
   * The cap is only lifted for the group that was asked for. Opening all of them
   * at once is the page the cap exists to prevent, and a single flag would have
   * done exactly that.
   */
  it("lifts the cap for one group only", () => {
    expect(LIST).toMatch(/const open = group === opened;/);
    expect(LIST).toMatch(/open \? groups\[group\]\.length : SHOWN\[group\]/);
  });

  /*
   * THE ONE PLACE EVERY GROUP IS UNCAPPED, AND WHY IT IS NOT THE PAGE ABOVE.
   *
   * `?all=seated` narrows the whole queue to `seatedLive` — the games the
   * games-at-once limit counts — because a seat-refused notice links its count
   * there and must open exactly that many rows. That set is bounded by the
   * limit, so showing all of it is not the fifty-row reminder the caps exist to
   * prevent. It is its own branch, keyed on the narrowing alone, so it cannot
   * become a flag that opens every group of the ordinary queue.
   */
  it("uncaps every group only on the seated narrowing, as its own branch", () => {
    expect(LIST).toMatch(/const seated = showAll === SEATED_ONLY;/);
    expect(LIST).toMatch(/const bucket = seated\s*\?[\s\S]{0,600}?shownGroup\(groups\[group\], groups\[group\]\.length\)/);
    expect(LIST).not.toMatch(/open \|\| seated/);
  });

  /*
   * A group that could be opened and not closed is the one-directional fault only
   * a return trip finds — AGENTS.md's own example is a language you cannot get
   * out of. The way back is drawn only on the group that is open, so it is not a
   * link doing nothing on four other panels.
   */
  it("offers a way back, on the opened group alone", () => {
    // Show fewer on an opened group; where the tab IS the group (Completed), the way back is the Newest arrow instead.
    expect(LIST).toMatch(/\{open && !whole \? \(/);
    expect(LIST).toMatch(/-fewer`\}/);
    expect(LIST).toMatch(/-newest`\}/);
    // Back to the tab the group lives in, not to the top of /play.
    expect(LIST).toMatch(/href=\{viewHref\(viewOfGroup\(group\)\)\}/);
  });

  /*
   * An unknown `?all=` opens nothing rather than throwing. A stale link is not
   * something to put an error in front of a reader for, and the page is the page
   * either way.
   */
  it("checks the group against the real list rather than trusting the address", () => {
    expect(LIST).toMatch(/function openedGroup/);
    expect(LIST).toMatch(/MY_GAME_GROUPS\.find\(\(group\) => group === asked\) \?\? null/);
    expect(MY_GAME_GROUPS.length).toBeGreaterThan(1);
  });

  /*
   * AND NOTHING IS ADDED TO A GROUP WITH NOTHING TO SAY. This is the ordinary
   * case — every group inside its cap — and it is the owner's daily page: an empty
   * flex row under all five panels would be a gap introduced by a feature that
   * had nothing to offer there.
   */
  it("draws no footer row on a group that is neither capped nor open", () => {
    expect(LIST).toMatch(/\{bucket\.hidden > 0 \|\| open \? \(/);
  });
});
