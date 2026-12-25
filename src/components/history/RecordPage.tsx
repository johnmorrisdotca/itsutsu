import { isRefusal } from "@/lib/api/paging";
import { currentSpeaker } from "@/lib/i18n/currentLocale";
import { variantName } from "@/lib/gomoku/variantCopy";
import { GameName } from "@/components/games/GameName";
import { PageTitle } from "@/components/layout/Headings";
import { PAGE_TITLE_KANJI } from "@/components/ui/ui.constants";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HistoryFilters } from "./HistoryFilters";
import { LiveRecord } from "./LiveRecord";
import { RecordText } from "./RecordText";
import type { RuleVariant } from "@/lib/gomoku/gomoku.types";
import { gamePath, historyPath } from "@/lib/gomoku/slugs";
import { RULE_VARIANT_DISPLAY } from "@/lib/gomoku/variants.constants";
import { fetchGameHistoryPage, fetchWholeRecord } from "@/lib/history/gameHistory";
import { resolveMember } from "@/lib/history/recordMember";
import { recordAsText } from "@/lib/history/recordText";
import { suggestName } from "@/lib/history/nameSuggestion";
import Link from "@/components/ui/Link";
import { weave } from "@/lib/i18n/weave";
import { toGameHistoryQuery } from "@/lib/history/gameHistoryQuery";
import { type ImpliedPlayer, recordAddress } from "@/lib/history/recordAddress";
import { RIVALRY_MOMENTS } from "@/lib/record/rivalry.constants";
import { RivalryPanel } from "./RivalryPanel";
import { SITE_NAME } from "@/lib/i18n/siteName";
import { GameTrail } from "@/components/games/GameTrail";
import { currentTestModeReader } from "@/lib/testMode/testMode";

type Params = Record<string, string | string[] | undefined>;

/**
 * The record: every finished game at /history, or one game's at
 * /games/<slug>/history, or the reader's own at /games/<slug>/me.
 *
 * Which game is in the path, because a game's record is a collection of its
 * own with an address of its own — a facet of the game rather than a namespace
 * beside it. The rest — result, size, player, sort, the page — are filters on
 * that collection and live in the query, so a filtered view can still be
 * linked, bookmarked and reloaded. The server reads them the same way the API
 * does, through `toGameHistoryQuery`.
 *
 * `at` is for a collection that is narrower than "this game": /games/<slug>/me
 * is one game's record with a player already fixed, and its pager, its filter
 * bar and its links have to stay on that address rather than widening to
 * everybody's.
 */
export async function RecordPage({
  variant,
  params,
  at,
  impliedPlayer,
}: {
  variant?: RuleVariant;
  params: Params;
  /** The address this collection lives at, when it is not the game's whole record. */
  at?: string;
  /**
   * A player filter the ADDRESS implies rather than the query string —
   * /games/<slug>/me, the only caller today. Applied to the query the same
   * way `variant` already is, and kept out of every address this page
   * writes: see `recordAddress`, which is what actually keeps a member's
   * whole name from ever reaching a URL a reader could bookmark, share or
   * find in a server log.
   */
  impliedPlayer?: ImpliedPlayer;
}) {
  const say = await currentSpeaker();
  const base = at ?? (variant === undefined ? "/history" : historyPath(variant));
  const { query: queryParams, flat } = recordAddress(params, { variant, impliedPlayer });

  const url = new URL(`https://itsutsu.local${base}`);
  for (const [key, value] of Object.entries(queryParams)) url.searchParams.set(key, value);

  const parsed = toGameHistoryQuery(url);
  /*
   * A PAGE DEGRADES WHERE THE API REFUSES, and the two are right for their own
   * readers. `/api/games` answers 400 naming the parameter, because a caller
   * wrote that address on purpose and can fix it. A person who followed a stale
   * link gets the record they came for and a line saying their filters were not
   * applied — a page is not a place to put an error somebody cannot act on.
   */
  const refused = isRefusal(parsed);
  const query = refused ? null : parsed;
  // What the query falls back to when the reader's own filters do not parse —
  // still carrying whatever the address itself implies, so an invalid `page`
  // on /games/<slug>/me can never widen "your games" into everybody's.
  const { query: fallbackParams } = recordAddress({}, { variant, impliedPlayer });
  const fallbackUrl = new URL(`https://itsutsu.local${base}`);
  for (const [key, value] of Object.entries(fallbackParams)) fallbackUrl.searchParams.set(key, value);
  const fallback = toGameHistoryQuery(fallbackUrl);
  /*
   * The bare address always parses — it is nothing but the path — so a refusal
   * here would be a programming mistake rather than something a reader did.
   * Thrown rather than coerced: a plausible empty query would render the record
   * of no games at all and look like a site with nothing in it.
   */
  if (isRefusal(fallback)) throw new Error(`The record's own address does not parse: ${fallback.error}`);
  const parsedAsked = query ?? fallback;
  /*
   * `?member=<id>` IS RESOLVED HERE, ONCE, AND THAT IS DELIBERATE.
   *
   * It is the address form every count on the site now links by — an id rather
   * than a member's whole name, the 0.133.0 rule `gamesHref` had missed — and
   * the record filters by the NAME that member's record is counted under, so
   * a link opens exactly the set the number came from. `resolveMember` does that
   * turn and settles `member` either way, so neither read below asks again.
   *
   * This page resolves it first because it needs the answer anyway: the chip bar
   * has to say what the record was narrowed to, and a narrowing applied with
   * nothing on screen to name it is the fault `narrowings.ts` exists to stop. An
   * id naming nobody used to stay on the query and be looked up three times.
   */
  const {
    query: asked,
    unknown: memberUnknown,
    againstUnknown,
    againstName,
  } = await resolveMember(parsedAsked);
  const testMode = await currentTestModeReader();
  const [page, whole] = await Promise.all([
    fetchGameHistoryPage(asked, testMode),
    fetchWholeRecord(asked, testMode),
  ]);

  const copy = variant === undefined ? null : RULE_VARIANT_DISPLAY[variant];
  const meant = asked.search !== null && page.items.length === 0 ? await suggestName(asked.search) : null;

  /*
   * WHERE THE PAGES AFTER THE FIRST ONE COME FROM.
   *
   * The same filters the server just read, so the scroller and the page below it
   * are looking at one set of games — built from `queryParams` rather than from
   * `flat`, because a game lives in the PATH here and the API takes it as a
   * filter.
   */
  const api = new URLSearchParams();
  for (const [key, value] of Object.entries(queryParams)) {
    // Both are positions rather than filters, and the cursor is the scroller's own.
    if (key === "page" || key === "cursor") continue;
    // A `member` naming nobody was not applied to the page above, and the API
    // refuses it outright — so the next page asks for the record this one shows.
    if (key === "member" && memberUnknown) continue;
    // The same for the other half of a pair, which the API would refuse as well.
    if (key === "against" && (memberUnknown || againstUnknown)) continue;
    api.set(key, value);
  }
  const endpoint = `/api/games?${api.toString()}`;

  /*
   * LIVE SCROLLING IS OFF WHERE THE ADDRESS IMPLIES A PLAYER, AND THAT IS A
   * PRIVACY DECISION RATHER THAN AN OVERSIGHT.
   *
   * /games/<slug>/me is one player's record, and `recordAddress` exists to keep
   * that member's whole name out of every address this page writes — a URL is a
   * more permanent and more sharable thing than a screen, and it ends up in
   * server logs. A fetch for the next page is a URL like any other. It cannot be
   * bookmarked or shared, but it is logged, so putting the name in one would
   * walk around the reason `flat` was separated from `query` in the first place.
   *
   * So that page keeps the pager, which needs no name in any address because the
   * server works out who "me" is from the session. Doing it properly needs the
   * next page to be asked for without naming anybody — a server function rather
   * than a query string — which is a bigger change than adding a scroller, and
   * is worth doing on its own rather than sliding in under this.
   *
   * `null` rather than a flag: it is exactly what `from` already means when
   * there is nothing more to scroll to, so `LiveRecord` needs no second idea of
   * why it is showing a pager.
   */
  const liveFrom = impliedPlayer === undefined ? page.next : null;

  return (
    <Page>
      <SiteHeader />

      {/*
        The game this record is of, named in the title and leading to the game,
        as a name always does here. `record-game` is what the specs read it from.
      */}
      <PageTitle
        title={
          variant !== undefined && copy !== null ? (
            <>
              {say.pairsWithKanji ? (
                <>
                  {say.say("nav.record")}
                  <span className={PAGE_TITLE_KANJI}>棋譜</span>
                </>
              ) : (
                <span className="font-mincho">{say.say("nav.record")}</span>
              )}
              <span className="text-lg font-normal" data-testid="record-game">
                <GameName variant={variant} kanji />
              </span>
            </>
          ) : (
            say.say("nav.record")
          )
        }
        kanji={variant !== undefined && copy !== null ? "" : "棋譜"}
        crumb={
          variant !== undefined && copy !== null ? (
            <GameTrail game={{ label: variantName(variant, say), href: gamePath(variant) }} steps={[{ label: say.say(impliedPlayer === undefined ? "nav.record" : "replay.yours") }]} />
          ) : undefined
        }
        lead={
          variant === undefined || copy === null
            ? say.say("replay.leadAll")
            : say.say("replay.leadGame", { game: variantName(variant, say) })
        }
      />

      {/*
        THE SCORE BEFORE THE GAMES, when this record is about two people: a pair
        (`?member=A&against=B`), or one member set against the reader. Every
        number on it opens exactly the games it counted, through the pair filter.
        `member` is the id the address named, and only when it named somebody.
      */}
      <RivalryPanel
        of={{ record: { between: asked.between, member: memberUnknown ? null : parsedAsked.member } }}
        variant={variant ?? null}
        moment={RIVALRY_MOMENTS.record}
      />

      <HistoryFilters
        variant={variant ?? null}
        appliedPlayer={
          asked.player === null
            ? null
            : {
                name: asked.player,
                /*
                 * The id the chip's own link is built from, whichever way the
                 * player arrived: the address implied them (/games/<slug>/me),
                 * or a count's link named them by `?member=`. Both are ids, and
                 * a chip that cannot be removed still has to lead somewhere
                 * real — `playerPath` prefers one for the same reason.
                 */
                memberId: impliedPlayer?.memberId ?? parsedAsked.member,
                // Removable unless the address is the one implying it — a
                // reader who typed ?player=X into /history can take it off;
                // /games/<slug>/me cannot mean anything else.
                removable: impliedPlayer === undefined,
                // So the chip's "×" deletes the parameter that is really there.
                ...(impliedPlayer === undefined && parsedAsked.member !== null
                  ? { via: "member" as const }
                  : {}),
                // Only a pair the query applied gets a chip: `between` is that fact.
                ...(asked.between !== null && againstName !== null
                  ? { against: { name: againstName, memberId: asked.between.against } }
                  : {}),
              }
        }
      />
      {refused || memberUnknown || againstUnknown ? (
        <p className="rounded-xl border border-rule px-4 py-3 text-sm text-muted">
          {(memberUnknown || againstUnknown) && !refused
            ? /*
               * A `?member=` naming nobody. Said rather than ignored: the filter
               * could not be applied, and a page that answered with the whole
               * record in silence is the same fault as one that narrows without
               * saying so — either way the reader cannot tell what they are
               * looking at.
               */
              say.say("replay.memberUnknown")
            : say.say("replay.filtersInvalid")}
        </p>
      ) : null}
      <LiveRecord
        first={page.items}
        from={liveFrom}
        pagination={page.pagination}
        endpoint={endpoint}
        at={base}
        params={flat}
        emptyNote={
          meant === null ? null : (
            <span className="mt-2 block" data-testid="history-did-you-mean">
              {weave(say.say("replay.didYouMean"), {
                name: (
                  <Link href={`${base}?search=${encodeURIComponent(meant)}`} className="underline underline-offset-4">
                    {meant}
                  </Link>
                ),
              })}
            </span>
          )
        }
      />
      {/*
        Every game these filters select, not just the page being looked at:
        somebody copying the record out wants the record, and the filters are
        how they said which part of it they meant.
      */}
      <RecordText
        text={recordAsText(whole.items, {
          heading:
            variant === undefined || copy === null
              ? say.say("replay.textHeadingAll", { site: SITE_NAME })
              : say.say("replay.textHeadingGame", { game: variantName(variant, say), site: SITE_NAME }),
          total: whole.total,
        }, say)}
      />
  </Page>
  );
}
