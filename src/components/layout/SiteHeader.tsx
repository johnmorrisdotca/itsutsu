import { Suspense } from "react";
import Link from "@/components/ui/Link";

import { AccountMenu } from "@/components/auth/AccountMenu";
import type { Who } from "@/components/auth/accountMenu.types";
import { currentSession } from "@/lib/auth/currentSession";
import { memberKeyOf } from "@/lib/auth/memberKey";
import { currentSpeaker } from "@/lib/i18n/currentLocale";
import { languageOptions } from "@/lib/i18n/dictionaries";
import { LANG_PARAM } from "@/lib/i18n/i18n.constants";
import { versionStamps } from "@/lib/version";
import { SITE_NAME } from "@/lib/i18n/siteName";
import { xpFlashFor, type XpToastHold } from "@/lib/xp/xpFlash";

import { BetaMark } from "./BetaMark";
import { BrandHero, BrandWordmark } from "./BrandMarks";
import { LearnTimeZone } from "./LearnTimeZone";
import { MemberStrip } from "./MemberStrip";
import { NavLinks } from "./NavLinks";
import { XpToasts } from "./XpToasts";
import { headerCounts } from "@/lib/history/headerCounts";
import { HeaderCountsSeed } from "./HeaderCountsSeed";

/**
 * Whether this is a session from before accounts: an invite code with nobody
 * behind it. `/api/session` makes it a member the first time it is asked, and
 * reissues the cookie, which a page render cannot do — so the menu asks, for
 * this session and no other.
 */
async function admitsOnArrival(): Promise<boolean> {
  const session = await currentSession();
  return session?.kind === "player" && !session.memberId && !session.email && Boolean(session.code);
}

/** Who is signed in, read on the server so the header is right on first paint. */
async function whoIsHere(): Promise<Who> {
  const session = await currentSession();
  if (session === null) return { signedIn: false, admin: false, email: null, name: null, picture: null, member: false };
  return {
    signedIn: true,
    admin: session.kind === "admin",
    email: session.email ?? null,
    name: session.name ?? null,
    picture: session.picture ?? null,
    /* A member behind the session — by id, or by address on an older Google cookie. It was "has an
       address", which drew the stranger's menu for everybody who came in with an invite code. */
    member: session.kind === "player" && memberKeyOf(session) !== null,
  };
}

async function HeaderCountsFromServer() {
  /*
   * A count that cannot be read leaves the badge and the strip empty, as a
   * failed request always did — never the page: the counts are a footnote to
   * it, and an error here would otherwise take the whole render down with it.
   */
  const counts = await headerCounts().catch((error: unknown) => {
    console.error(error);
    return null;
  });
  return <HeaderCountsSeed counts={counts} />;
}

/**
 * The site's sections and New game. Everything about the reader's own account
 * is `Account`, beside it rather than inside it, so a phone can lift the
 * account to the logo's row while the sections keep a row of their own.
 */
async function Nav() {
  return (
    <nav data-site-nav className="order-3 flex w-full items-center gap-x-3 gap-y-1 text-[0.8125rem] sm:order-none sm:w-auto sm:flex-wrap sm:gap-x-4 sm:text-sm select-none">
      <NavLinks />
      {/*
        Draws nothing. Here rather than beside the two mastheads below because
        `Nav` is the one thing both of them render, so this is mounted exactly
        once per page whichever shape the header takes. It has to be inside a
        server-rendered page at all, which is why it is not in the root layout:
        a layout renders once per document load, and the day it records is a
        fact about the browser that has just arrived.
      */}
      <LearnTimeZone />
      {/*
        The badge's and the strip's counts, worked out in this render and
        streamed in behind the boundary so the bar never waits for them — see
        `headerCounts`. Draws nothing.
      */}
      <Suspense fallback={null}>
        <HeaderCountsFromServer />
      </Suspense>
    </nav>
  );
}

/** Everything about the reader's own account, the operator's links among it, so the bar is the same for everybody. */
async function Account({ className }: { className: string }) {
  const [who, admit, say] = await Promise.all([whoIsHere(), admitsOnArrival(), currentSpeaker()]);
  const { semver } = versionStamps();
  return (
    <span className={`flex items-center text-sm ${className}`} data-testid="account-slot">
      <AccountMenu
        initial={who}
        admit={admit}
        languages={{ options: languageOptions(), current: say.locale, param: LANG_PARAM, label: say.say("site.language") }}
        version={{ stage: say.say("chrome.stage"), semver }}
      />
    </span>
  );
}

/**
 * THE BAR, AND WHERE THE ACCOUNT SITS IN IT.
 *
 * The owner, 2026-09-28, at a phone header four rows deep: "In mobile, the User
 * Name dropdown should flow to the top right of the page, rather than below
 * the first row." So below `sm` the wrapper is `contents`: the sections and
 * the account become the masthead's own items, the account is ordered onto
 * the logo's row at its right (or pinned to the hero's top right corner on the
 * front page), and the sections take the full row under it. At `sm` and up
 * the wrapper is the one flex row it always was — sections, New game, account
 * — and wraps as one, so the desktop header is unchanged.
 */
function Bar({ hero }: { hero: boolean }) {
  return (
    <div className="contents sm:flex sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-1">
      <Nav />
      <Account className={hero ? "absolute top-0 right-0 sm:static" : "order-2 sm:order-none"} />
    </div>
  );
}

/**
 * The masthead.
 *
 * Two forms of the same thing. The front page carries the full hero — the 五つ
 * avatar beside the wordmark — because that is the page that introduces the
 * site. Every other page carries the compact wordmark, so the mark appears
 * once per page rather than twice stacked. The game being played says its own
 * name where it is played, not up here.
 */
export async function SiteHeader({
  hero = false,
  xpHeldBy,
}: {
  hero?: boolean;
  /** A game-end batch of toasts the page's result card is saying instead — see `XpToasts`. */
  xpHeldBy?: XpToastHold;
}) {
  const say = await currentSpeaker();
  if (hero) {
    return (
      <>
        <header data-chrome className="relative flex flex-col items-center gap-3 border-b border-rule pb-6">
          {/*
            On a phone the hero keeps to the left and leaves the right-hand
            corner to the account, which is pinned there: centred at full
            width, the wordmark ran under the account's face.
          */}
          <Link href="/" aria-label={say.say("chrome.homeLink", { site: SITE_NAME })} className="block w-[calc(100%-4rem)] max-w-2xl self-start select-none sm:w-full sm:self-auto">
            <BrandHero className="w-full" />
          </Link>
          <p className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted">
            {say.say("chrome.tagline")}
            <BetaMark />
          </p>
          <Bar hero />
        </header>
        {/* No member line under the hero: the owner, 2026-09-24, "don't bother showing it in the Home page". */}
        <XpFlashToasts heldBy={xpHeldBy} />
      </>
    );
  }

  return (
    <>
      {/*
        The masthead and the member line under it, as one block, so the line is
        the same distance from the rule on every page. Apart, the page's own gap
        came between them, and that gap is not the same on every page (the owner,
        2026-09-24: "some pages there is more space between the bar and the
        subheader").
      */}
      <div className="flex flex-col gap-2.5">
        <header data-chrome className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-rule pb-5 sm:items-end sm:gap-y-4">
          {/*
            The Beta mark on the wordmark's own row, beside it — the owner: "should be
            same row inline". It widens the masthead's first row by the pill, so
            where the bar was already a tight fit it wraps a line sooner; the
            header spec measures that it never lands on the bar.
          */}
          <span className="order-1 flex items-center gap-2 sm:order-none">
            <Link href="/" aria-label={say.say("chrome.homeLink", { site: SITE_NAME })} className="block select-none">
              <BrandWordmark className="h-9 w-auto sm:h-10" />
            </Link>
            <BetaMark />
          </span>
          <Bar hero={false} />
        </header>
        {/* The member's own figures, one quiet line: see `MemberStrip`. */}
        <MemberStrip />
      </div>
      <XpFlashToasts heldBy={xpHeldBy} />
    </>
  );
}

/**
 * The XP a member has earned and not been shown, if there is any.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * HERE AND NOT IN THE ROOT LAYOUT, AND THE DOCS ARE WHAT SETTLE IT
 * ─────────────────────────────────────────────────────────────────────────
 *
 * `XP_DESIGN.md` says the masthead and gives a cost reason. There is a second
 * reason, and it is the one that decides: **"Layouts do not rerender on
 * navigation"** — `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/layout.md`.
 * A root-layout mount renders once per document load, so a member who earns XP
 * and then moves around the site with `next/link` would be shown nothing until
 * they reloaded. `SiteHeader` is mounted by each PAGE, which does re-render on
 * navigation, so the flash is read on the next page they open — which is the
 * whole of the mechanism.
 *
 * The cost is nothing either way. `xpFlashFor` asks who is signed in first and
 * returns before touching the database for a signed-out reader; for a member,
 * the flash is a column on the row `memberRowFor` has already cached for this
 * request. No fetch, no timer, no polling: the awarder wrote it, and this reads
 * it once.
 *
 * A page with no masthead shows no toast, which `XP_DESIGN.md` accepts: the
 * ledger still has it and the next page with chrome says so.
 *
 * ONE HOST PER RENDER. The two branches above are one page's two shapes, so
 * only one of them ever renders — and `xpToastMount.test.ts` is the gate that
 * keeps a second host from appearing anywhere else.
 */
async function XpFlashToasts({ heldBy }: { heldBy?: XpToastHold }) {
  const flash = await xpFlashFor();
  /*
   * THE HOST STAYS WHEN THERE IS NOTHING NEW, AND THAT IS THE FIX. It used to
   * be left out whenever no flash was waiting. But the toast clears the flash
   * the moment it shows, so ANY re-render of the page in the next few seconds
   * drew the header with no flash and unmounted the host with the toast still
   * in it, mid-read. The deploy runner caught exactly that on 2026-09-24: the
   * XP toast spec's toast and its announcer both gone from /players 0.7
   * seconds after arriving, with no request of the page's own. What re-rendered
   * it there was not found; this makes any re-render harmless. Mounted with
   * nothing, the host keeps the toasts it is already showing: an empty list
   * admits nothing and removes nothing.
   */
  if (flash === null) return <XpToasts at="" items={[]} holdFor={null} />;
  // Held only for the exact batch the page's result card read, by its stamp.
  const holdFor = heldBy !== undefined && heldBy.at === flash.at ? heldBy : null;
  return <XpToasts at={flash.at} items={flash.toasts} holdFor={holdFor} />;
}
