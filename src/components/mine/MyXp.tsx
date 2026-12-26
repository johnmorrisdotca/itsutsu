import type { Say } from "@/lib/i18n/messages.types";
import { countValues } from "@/lib/i18n/formats";
import Link from "@/components/ui/Link";

import { CELL, HEAD, ROW_CLASS, TABLE_CLASS, TABLE_HEAD_CLASS } from "@/components/players/PlayerRecord";
import { DayZoneNote } from "./DayZoneNote";
import { AwardAbout } from "@/components/xp/AwardAbout";
import { ABOUT_ON_A_DESK } from "@/components/xp/xp.constants";
import { Paired } from "@/components/i18n/Paired";
import { currentMemberRow } from "@/lib/auth/currentSession";
import { currentTranslations } from "@/lib/i18n/currentLocale";

import { isRefusal } from "@/lib/api/paging";
import { LevelName } from "@/components/xp/LevelName";
import { levelPath, xpLevelName } from "@/lib/xp/levelNames";
import { xpMoreHref, xpParamsFrom } from "@/lib/xp/xpHistory";
import { xpLedgerPage } from "@/lib/xp/xpHistoryPage";
import { xpStanding } from "@/lib/xp/xpCurve";
import { XP_VARIANTS_TO_PLAY } from "@/lib/xp/xpGame";
import { xpForBadge } from "@/lib/xp/xpScope";
import type { XpLedgerRow } from "@/lib/xp/xpHistory.types";
import { TABLE_SCROLL } from "@/components/ui/ui.constants";
import { sayRefusal } from "@/lib/api/refusalText";

/**
 * A MEMBER'S OWN XP: WHAT THEY HAVE, AND EVERY AWARD THAT MADE IT.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * IT SHOWS THE LEDGER, NOT THE WAY TO IT
 * ─────────────────────────────────────────────────────────────────────────
 *
 * The total and the level are one line, and under them is the ledger itself —
 * not a link to a page that has it. AGENTS.md's rule, and the reason the record
 * is on this page too rather than one click under it: a link is the way to MORE
 * of something already on the page, never the page's answer to the question it
 * exists to answer. "You have 1,275 XP" with nothing behind it is the same
 * failure as a count with no link, one layer out — it states a conclusion and
 * withholds the evidence.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * AND AN EMPTY LEDGER IS DATA
 * ─────────────────────────────────────────────────────────────────────────
 *
 * The owner's rule, verbatim: *"empty tables are fine! show the table. Show nothing
 * has been played yet… and that's a change to have a link saying - be the first
 * to play!"* So a member with no awards gets the headings, their level-1
 * standing, and a line saying where XP comes from with the way to go and earn
 * some. It does not hide itself and it does not apologise — the shape of what
 * this site keeps is worth showing before there is anything in it, and the
 * ledger is empty for every member on the site today.
 *
 * The stranger's case does not arise here: `/me` redirects a signed-out reader
 * to `/join` before this renders. The leaderboard on `/xp` is where the
 * invitation has to be worded for somebody who is not signed in.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * WHAT IT COSTS
 * ─────────────────────────────────────────────────────────────────────────
 *
 * The total, the level and the distance to the next come off the `Member` row
 * `/me` has already fetched — the level is a lookup over a hundred-element
 * array, never a stored column, so a list that has the row has the level. The
 * ledger is one page of `XpEvent` off `XpEvent_memberId_createdAt_idx`, plus one
 * bounded read resolving the page's game ids to their variants, without which a
 * match has no address at all. See `xpHistoryPage.ts` for why that is the line.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * A LIST, NOT A RecordTable
 * ─────────────────────────────────────────────────────────────────────────
 *
 * `RecordTable` owns every table of W/L/D on this site and is right to: five
 * pages had invented four column orders for the same five figures. A ledger is
 * none of those figures — it is one row per award, with a date, a number of
 * points and the thing it was about — so `RecordTable` would have to grow a
 * column set it has no other caller for, which is how a shared component
 * becomes five tables again. What IS shared is the look: the heading
 * typography, the row rule and the cell padding come from `PlayerRecord.tsx`,
 * so the ledger reads as this site's table even though it is not that one.
 */

/** The day a row was earned, in the member's own zone. */
function Earned({ row }: { row: XpLedgerRow }) {
  /*
   * `dayKey` rather than a formatted `earnedAt`, and that is a correctness
   * choice rather than a convenience. The day key was written in the member's
   * own time zone by `xpDayKey`; formatting the timestamp here would format it
   * in the SERVER's zone, so a member in Tokyo would be shown the previous day
   * for everything they earned before nine in the morning. The exact moment is
   * still in the markup, as the `datetime` a `<time>` element carries.
   */
  return (
    <time dateTime={row.earnedAt} className="text-muted">
      {row.dayKey}
    </time>
  );
}

/**
 * The total, the level, how far the next one is, and the way on to the two
 * pages a level belongs to.
 *
 * EVERY LEVEL NAMED HERE LEADS SOMEWHERE. XP-09 built this line when
 * `/xp/levels` and `/xp` did not exist and its comment said exactly that: "a
 * link to a page that is not there is worse than a plain word. Both belong here
 * the day they land." They landed in 0.164.0, so the rung the reader stands on
 * goes through `LevelName` to its own page and the rung ahead links to theirs.
 * Two named ranks with nothing behind them were sitting on the one line a member
 * reads about their own standing.
 *
 * THE TWO PAGES ARE A LINE UNDER THE BAR AND NOT A PANEL. "Show The Data, Not
 * The Way To It" is why this component exists at all — the ledger is below it
 * rather than a link to one — and the same rule says what these two may be: the
 * hundred rungs, and where the reader stands among people, are MORE of what the
 * line above already shows. They are the only links here that lead off the panel.
 */
function Standing({ xp, say }: { xp: number; say: Say }) {
  const standing = xpStanding(xp);
  const atTheTop = standing.span === 0;
  const next = standing.level + 1;
  return (
    <div className="flex flex-col gap-1.5" data-testid="my-xp-standing">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
        <span className="font-mono text-lg tabular-nums" data-testid="my-xp-total">
          {say.number(xp)} {say("xp.unit")}
        </span>
        {/*
          The badge rather than a word: the number, the name, the kanji on hover
          and the way to the rung — the same mark that now sits beside a member's
          name in every list, so a reader meets their level in one form wherever
          they meet it.
        */}
        <LevelName level={standing.level} className="text-sm font-semibold" testId="my-xp-level" />
        <span className="text-muted" data-testid="my-xp-next">
          {atTheTop ? (
            say("xp.atTheTop")
          ) : (
            say.rich("xp.toNext", {
              count: say.number(standing.toNext),
              name: () => (
                <>
              {/*
                The rung AHEAD, named and linked — a plain `Link` and not a
                second `LevelName`, because "215 to Lv 13 · Game Boy" puts two
                badges on one line and the number in this sentence is a DISTANCE
                rather than a place in the order. `levelPath` is the one
                definition of where a rung lives, so it cannot drift from the
                badge beside it.
              */}
              <Link
                href={levelPath(next)}
                className="underline underline-offset-4"
                data-testid="my-xp-next-level"
              >
                {xpLevelName(next, say.locale)}
              </Link>
                </>
              )
            })
          )}
        </span>
      </p>
      {/*
        The bar is `aria-hidden`: it says the same thing as the line above it,
        which is already words, and a progress bar announced as "63%" after
        "215 to ColecoVision" is the same fact twice in a worse unit.
      */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-shade" aria-hidden>
        <div
          className="h-full rounded-full bg-moss"
          style={{ width: `${Math.round(standing.ratio * 100)}%` }}
        />
      </div>
      <p className="text-xs text-muted">
        <Link
          href="/xp/levels"
          className="underline underline-offset-4"
          data-testid="my-xp-ladder-link"
        >
          <Paired en={say("mine.xpAllLevels")} kanji="百級" kanjiClassName="" />
        </Link>
        {" · "}
        <Link href="/xp" className="underline underline-offset-4" data-testid="my-xp-leaderboard-link">
          <Paired en={say("mine.xpWhere")} kanji="順位" kanjiClassName="" />
        </Link>
      </p>
    </div>
  );
}

/**
 * The ledger's own headings, which stand whether or not there is a row under
 * them.
 *
 * FOUR COLUMNS ON A DESK, THREE ON A PHONE. At 390 the fourth one squeezed
 * every other cell until "that match" broke over two lines and the sentence
 * became a two-word-wide ribbon — a table crushed rather than a table read. So
 * `About` folds into the row's own cell below that width and the heading folds
 * with it, which is why the subject appears twice in the markup: one of the two
 * is always `display: none`, so a reader and a screen reader each meet exactly
 * one. The alternative was hiding the sentence on a phone, and the sentence
 * saying what an award was for is the column a ledger exists for.
 */

function Headings({ say }: { say: Say }) {
  return (
    <thead className={TABLE_HEAD_CLASS}>
      <tr>
        <th scope="col" className={HEAD}>{say("mine.xpEarned")}</th>
        <th scope="col" className={HEAD}>{say("xp.unit")}</th>
        <th scope="col" className={HEAD}>{say("xp.history.for")}</th>
        <th scope="col" className={`${HEAD} ${ABOUT_ON_A_DESK}`}>{say("xp.history.about")}</th>
      </tr>
    </thead>
  );
}

/**
 * Everything a member has earned, newest first, and their standing above it.
 *
 * THE STANDING COSTS NO QUERY. `memberRowFor` is `cache()`d per request and has
 * already run on this render — `currentSession()` → `touchMember()` calls it on
 * every server-rendered page — and its `select` already carries `id` and `xp`.
 * So this is a cache hit, and reading the total here is the pattern that file's
 * own comment states: *a preference is read by riding this query, never by
 * adding one*. `fetchProfile`'s row could not answer it; `MemberProfile` is
 * declared over a session-shaped `Member` and knows nothing about XP.
 *
 * Which leaves exactly one read of its own: the page of the ledger.
 */
export async function MyXp({
  params,
}: {
  /** The page's own search parameters: the cursor, the sort, and the open tab. */
  params: Record<string, string | string[] | undefined>;
}) {
  const say = await currentTranslations();
  // The signed-in member's row, as the session names it — by id, however they came in.
  const row = await currentMemberRow();
  if (row === null) {
    /*
     * THE OPERATOR IS NOT A MEMBER. `currentMemberId` answers null for the admin
     * session and `touchMember` returns early, so there is no row to have earned
     * anything — which is a different fact from having earned nothing, and said
     * differently. A standing of "0 XP, Level 1" here would be a judgement about
     * somebody the ladder does not hold.
     */
    return (
      <p className="text-sm text-muted" data-testid="my-xp-no-member">
        {say("mine.xpNoMember")}
      </p>
    );
  }

  const query = xpParamsFrom(params);
  const page = await xpLedgerPage({ memberId: row.id, params: query, locale: say.locale });

  return (
    <div className="flex flex-col gap-4" data-testid="my-xp">
      {/* The badge's total, decided in one place — see `xpForBadge`. */}
      <Standing xp={xpForBadge(row)} say={say} />
      <DayZoneNote timeZone={row.timeZone} country={row.country} preferences={row.preferences} say={say} />

      {isRefusal(page) ? (
        /*
         * A sort this list does not have, refused by name rather than answered
         * with the default order — which would tell a reader their sort worked.
         * A line on the page and not a 500: the standing above it is still true,
         * and the ledger's own address is one link away from being right.
         */
        <p className="text-sm text-ink-soft" data-testid="my-xp-refused">
          {sayRefusal(say, page)}{" "}
          <Link href="/me/xp" className="underline underline-offset-4">
            {say("mine.xpStartAgain")}
          </Link>
        </p>
      ) : (
        <>
          <div className={TABLE_SCROLL}>
            <table className={TABLE_CLASS} data-testid="my-xp-ledger">
              <Headings say={say} />
              <tbody>
                {page.items.length === 0 ? (
                  <tr className={ROW_CLASS}>
                    {/*
                      The shape, and the way in. Not a hidden panel and not a
                      sentence apologising for the absence: "nobody has earned
                      anything here yet" is a true fact about this member, and
                      every one of the site's games is a first play
                      somebody has not had — counted from `XP_VARIANTS_TO_PLAY`, never typed.
                    */}
                    <td colSpan={4} className="py-3 text-sm text-muted" data-testid="my-xp-empty">
                      {say.rich("mine.xpEmpty", {
                        games: say("count.gameKind", { ...countValues(say.locale, XP_VARIANTS_TO_PLAY) }),
                        link: () => (
                          <Link href="/games" className="underline underline-offset-4">
                            {say("mine.xpEmptyLink")}
                          </Link>
                        )
                      })}
                    </td>
                  </tr>
                ) : (
                  page.items.map((row) => (
                    <tr key={row.id} className={ROW_CLASS} data-testid="my-xp-award">
                      {/*
                        `whitespace-nowrap` on both figures. At 390 the browser
                        will break "2026-09-08" across two lines to make room for
                        the sentence beside it, and a date in two pieces is the
                        one thing in the row that stops being readable. The
                        sentence is what should wrap, and does.
                      */}
                      <td className={`${CELL} whitespace-nowrap align-top`}>
                        <Earned row={row} />
                      </td>
                      <td
                        className={`${CELL} whitespace-nowrap align-top`}
                        data-testid="my-xp-points"
                      >
                        +{row.points}
                      </td>
                      <td className="py-1.5 pr-3 align-top">
                        <span className="font-semibold">
                          <Paired
                            en={row.label}
                            kanji={row.kanji}
                            kanjiClassName="ml-1 font-mincho text-[0.68rem] font-normal opacity-70"
                          />
                        </span>
                        {/* The sentence saying what it was for, from the catalogue. */}
                        <span className="block text-xs text-muted">{row.blurb}</span>
                        {/*
                          The phone's About, under the sentence — see
                          ABOUT_ON_A_DESK — and NOT for a row about nothing.
                          The dash exists to fill a column cell so the column
                          stays aligned; with no column to fill it is a line of
                          punctuation on a phone saying what the absence of a
                          line already says.
                        */}
                        {row.about.of === "nobody" ? null : (
                          <span className="mt-0.5 block sm:hidden">
                            <AwardAbout about={row.about} whose="yours" />
                          </span>
                        )}
                      </td>
                      <td className={`py-1.5 pr-3 align-top ${ABOUT_ON_A_DESK}`}>
                        <AwardAbout about={row.about} whose="yours" />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {page.next === null ? null : (
            /*
             * A LINK, so the next page has an address: it can be shared,
             * opened in a new tab, and it works with no JavaScript — the same
             * reasoning the tabs above it keep. It carries the cursor and every
             * other parameter, `view` included, so "more" stays on this tab.
             */
            <p className="text-sm">
              <Link
                href={xpMoreHref("/me/xp", query, page.next)}
                scroll={false}
                className="underline underline-offset-4"
                data-testid="my-xp-more"
              >
                {say("mine.xpEarlier")}
              </Link>
            </p>
          )}

          {page.skipped.unknownType > 0 ? (
            /*
             * Said out loud rather than swallowed. A row whose type this deploy
             * has never heard of cannot be explained, so it is dropped — and a
             * ledger quietly one row short is exactly the kind of silence
             * AGENTS.md is about. It should never appear.
             */
            <p className="text-xs text-muted" data-testid="my-xp-skipped">
              {say("xp.history.skipped", { ...countValues(say.locale, page.skipped.unknownType) })}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
