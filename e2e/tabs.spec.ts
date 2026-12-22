import { expect, test } from "@playwright/test";

import { memberContext, removeMember } from "./members";
import { answerAgeBand, expectTabs, ready } from "./support";

/**
 * A page with several sections shows one at a time, and the address says
 * which.
 *
 * This is a standing rule rather than one page's design, so it is tested as
 * one: the same behaviour is asked of a player's record and of the operator's
 * page, which are the two that have it. A tab that cannot be linked to is a
 * tab somebody has to explain over the phone.
 */
test.describe("a page of many sections is tabs", () => {
  test("the address names the open tab, and opening that address opens it", async ({ page }) => {
    await page.goto("/players/chibi");
    // The first tab is the plain address: an ordinary link to a player must
    // not grow a query string just by being looked at.
    expect(new URL(page.url()).search).toBe("");
    await expect(page.getByTestId("legacy-source")).toHaveAttribute("data-site", "ItsYourTurn.com");

    await page.getByTestId("tab").filter({ hasText: "GoldToken" }).click();
    await expect(page).toHaveURL(/\/goldtoken$/);
    await expect(page.getByTestId("legacy-source")).toHaveAttribute("data-site", "GoldToken.com");

    // The whole point: that address, opened cold, is the same page.
    await page.goto("/players/chibi/goldtoken");
    await expect(page.getByTestId("legacy-source")).toHaveAttribute("data-site", "GoldToken.com");
    await expect(page.getByTestId("tab").filter({ hasText: "GoldToken" })).toHaveAttribute("data-open", "true");
  });

  test("an address naming a tab that is not there is not found, and so is the first tab by name", async ({ page }) => {
    // Tabs are paths (the owner, 2026-09-26): one page, one address, and no quiet fallback that keeps a dead link looking alive.
    expect((await page.goto("/players/chibi/myspace"))?.status()).toBe(404);
    expect((await page.goto("/admin/access"))?.status()).toBe(404);
    // Nor does the old query open anything but the plain page.
    await page.goto("/players/chibi?view=goldtoken");
    await expect(page.getByTestId("legacy-source")).toHaveAttribute("data-site", "ItsYourTurn.com");
  });

  test("a record from one site still has this site's tab beside it", async ({ page }) => {
    /*
     * Kyokosan played on ItsYourTurn and nowhere else, and never here. She
     * still has this site's tab beside her site's. A page whose tabs depend
     * on a count being zero looks like a different kind of page to the
     * reader, and what this site holds of somebody is worth saying even when
     * it is nothing. The third is how her XP was earned (`XP_HISTORY_TAB`,
     * "xp"), which every page with a member row behind it has had since
     * 0.197.0.
     */
    await page.goto("/players/kyokosan");
    await expectTabs(page, ["itsyourturn", "itsutsu", "xp"]);
    // The record made elsewhere comes first, so the page opens on its substance.
    await expect(page.getByTestId("legacy-source")).toHaveAttribute("data-site", "ItsYourTurn.com");

    await page.getByTestId("tab").filter({ hasText: "Itsutsu" }).click();
    await expect(page).toHaveURL(/\/itsutsu$/);
    // And it says what an empty record means for somebody who never played
    // here, rather than telling her to wait for a rating.
    const empty = page.getByTestId("player-no-games");
    await expect(empty).toContainText("No games on Itsutsu");
    await expect(empty).not.toContainText("yet");
  });

  test("a remembered record is not told to wait for a first game", async ({ page }) => {
    // "No finished games yet" is the wrong word about somebody who has died.
    await page.goto("/players/chibi/itsutsu");
    const empty = page.getByTestId("player-no-games");
    await expect(empty).toContainText("kept rather than added to");
    await expect(empty).not.toContainText("yet");
  });

  test("the players page is six lists, one at a time", async ({ page }) => {
    /*
     * A directory of two hundred, a ladder of fifty, the computer players and
     * the kept records, stacked down one page — the ladder was three screens
     * below the fold on the day it was added. The fifth is the buddy list,
     * since 0.227.0; the sixth is Champions, a page of its own drawn as a tab.
     */
    await page.goto("/players");
    await expect(page.getByTestId("tab")).toHaveCount(6);
    await expect(page.getByTestId("directory-section")).toBeVisible();
    // One at a time: the ladder is not also on screen below the directory.
    await expect(page.getByTestId("ladder-section")).toHaveCount(0);
    await expect(page.getByTestId("computer-players")).toHaveCount(0);
    await expect(page.getByTestId("remembered-section")).toHaveCount(0);

    // Who is here right now stands above the tabs on every one of them: it is
    // the only thing on the page that answers "can I get a game this minute".
    await expect(page.getByTestId("here-now")).toBeVisible();

    await page.getByTestId("tab").filter({ hasText: "Ladder" }).click();
    await expect(page).toHaveURL(/\/ladder$/);
    await expect(page.getByTestId("ladder-section")).toBeVisible();
    await expect(page.getByTestId("directory-section")).toHaveCount(0);
    await expect(page.getByTestId("here-now")).toBeVisible();

    await page.goto("/players/bots");
    await expect(page.getByTestId("computer-players")).toBeVisible();
    await expect(page.getByTestId("tab").filter({ hasText: "Bots" })).toHaveAttribute("data-open", "true");

    await page.goto("/players/honors");
    await expect(page.getByTestId("legacy-roll-remembered")).toBeVisible();

    // Champions is its own page, and it draws the same strip with itself open, and the way back.
    await ready(page, "tabs");
    await page.getByTestId("tab").filter({ hasText: "Champs" }).click();
    await expect(page).toHaveURL(/\/champions$/);
    await expect(page.getByTestId("champions")).toBeVisible();
    await expect(page.getByTestId("tab").filter({ hasText: "Champs" })).toHaveAttribute("data-open", "true");
    await ready(page, "tabs");
    await page.getByTestId("tab").filter({ hasText: "Members" }).click();
    await expect(page).toHaveURL(/\/players$/);
    await expect(page.getByTestId("directory-section")).toBeVisible();
  });

  test("a narrowed directory is still an address with no tab on it", async ({ page }) => {
    /*
     * The members are the first tab, so /players?who=computers is a filtered
     * directory rather than a page that needs both a tab and a filter spelled
     * out. Every link somebody had to the players page still works.
     */
    await page.goto("/players?who=everyone");
    await expect(page.getByTestId("directory-section")).toBeVisible();
    await expect(page.getByTestId("tab").filter({ hasText: "Members" })).toHaveAttribute("data-open", "true");
  });

  test("a member's own page is six parts, one at a time", async ({ page }) => {
    /*
     * The record, the profile, the four words, the defaults for a new game,
     * and the people they have said something about. Six panels down one page before this,
     * with the record — the part somebody comes back to look at rather than
     * fills in once — at the bottom of it.
     */
    await page.goto("/me");
    // Six since 0.161.0: Record, XP, Profile, Words, Settings (New games until 0.292.0), People.
    await expect(page.getByTestId("tab")).toHaveCount(6);
    await expect(page.getByTestId("my-record")).toBeVisible();
    await expect(page.getByTestId("my-profile")).toHaveCount(0);
    await expect(page.getByTestId("my-people")).toHaveCount(0);

    // The name stands above them all: it is the one thing the site asks for.
    await expect(page.getByTestId("name-form")).toBeVisible();

    await page.getByTestId("tab").filter({ hasText: "People" }).click();
    await expect(page).toHaveURL(/\/people$/);
    await expect(page.getByTestId("buddies")).toBeVisible();
    await expect(page.getByTestId("name-form")).toBeVisible();
    await expect(page.getByTestId("my-record")).toHaveCount(0);

    await page.goto("/me/settings");
    await expect(page.getByTestId("game-defaults-panel")).toBeVisible();
    await expect(page.getByTestId("settings-form")).toBeVisible();
    await expect(page.getByTestId("tab").filter({ hasText: "Settings" })).toHaveAttribute("data-open", "true");
  });

  test("a new member is asked one question at a time, with no tabs under it", async ({ browser, baseURL }) => {
    /*
     * The welcome exists to ask what the site needs and nothing else. A row of
     * tabs beneath it is the rest of the site arriving before that is
     * answered, which is what the page was already avoiding by hiding those
     * panels. A member of its own, because answering writes to the row and a
     * retry on the operator's would find the question already answered.
     */
    const stamp = Date.now().toString(36);
    const me = { email: `welcome-${stamp}@example.test`, name: `Welcome ${stamp}` };
    const context = await memberContext(browser, baseURL!, me);
    try {
      const page = await context.newPage();
      await page.goto("/me?welcome=1");
      await expect(page.getByTestId("welcome")).toBeVisible();
      // The age band first (PRIV-02), then the name, and no tabs under either.
      await expect(page.getByTestId("age-band-form")).toBeVisible();
      await expect(page.getByTestId("tabs")).toHaveCount(0);
      await answerAgeBand(page);
      await expect(page.getByTestId("name-form")).toBeVisible();
      await expect(page.getByTestId("tabs")).toHaveCount(0);
    } finally {
      await context.close();
      await removeMember(me.email);
    }
  });

  test("the operator's page is seven tabs, one part at a time", async ({ page }) => {
    /*
     * The door, the members, the bots, the work and the log. It was three
     * headings on one page with the whole features board inside the third, which
     * made it long however short the headings were — and the programs were in
     * the members list among the people, which is a different kind of row to
     * anybody who runs a site.
     */
    await page.goto("/admin");
    // Named rather than counted: the door, the site, the members, the bots, the work, the reports, and the operator log.
    await expectTabs(page, ["access", "settings", "members", "bots", "tickets", "reports", "log"]);
    await expect(page.getByTestId("admin-door")).toBeVisible();
    // One at a time: the board is not also on screen behind the invites.
    await expect(page.getByTestId("admin-backlog")).toHaveCount(0);
    await expect(page.getByTestId("admin-people")).toHaveCount(0);
    await expect(page.getByTestId("admin-machines")).toHaveCount(0);

    await page.getByTestId("tab").filter({ hasText: "Tickets" }).click();
    await expect(page).toHaveURL(/\/tickets$/);
    await expect(page.getByTestId("admin-backlog")).toBeVisible();
    await expect(page.getByTestId("admin-door")).toHaveCount(0);

    await page.goto("/admin/members");
    await expect(page.getByTestId("admin-people")).toBeVisible();
    await expect(page.getByTestId("tab").filter({ hasText: "Members" })).toHaveAttribute("data-open", "true");
    // And the programs are not in it: they are one tab along.
    await expect(page.getByTestId("admin-machines")).toHaveCount(0);

    await page.getByTestId("tab").filter({ hasText: "Bots" }).click();
    await expect(page).toHaveURL(/\/bots$/);
    await expect(page.getByTestId("admin-bots-table")).toBeVisible();
    await expect(page.getByTestId("admin-people")).toHaveCount(0);
  });
});
