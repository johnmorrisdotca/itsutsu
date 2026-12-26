import { translatorFor } from "@/lib/i18n/translations";
import type { Say } from "@/lib/i18n/messages.types";
import { Suspense } from "react";

import { FamilyMark } from "@/components/games/FamilyMark";
import { GameCards } from "@/components/games/GameCards";
import { GameList } from "@/components/games/GameList";
import { FamilyStatsLine } from "@/components/games/GameStats";
import { Tabs } from "@/components/ui/Tabs";
import { PANEL_CLASS } from "@/components/ui/ui.constants";
import type { CatalogueStats } from "@/lib/catalogue/catalogue.types";
import {
  CATALOGUE_VIEWS,
  type CatalogueView,
} from "@/lib/gomoku/catalogueView";
import { GAMES_TABS } from "@/lib/catalogue/gamesTabs";
import { EVERY_GAME_KEY, gameCopyFor, isCasualKind, isHousekiKind, isPartyKind, isPuzzleKind } from "@/lib/catalogue/gameKeys";
import { VARIANT_SPECS } from "@/lib/gomoku/gomoku.constants";
import { rulesAttribution } from "@/lib/gomoku/attributionCopy";
import { shelfCountWords } from "@/lib/gomoku/familyWords";
import { DEFAULT_LOCALE } from "@/lib/i18n/i18n.constants";
import type { Locale } from "@/lib/i18n/i18n.types";

import { FamilyBody } from "@/components/games/FamilyBody";
import { loadFamilyCards } from "@/app/(site)/games/familyCards.action";
import { FamilyFold } from "@/components/games/FamilyFold";
import { familyOpenAt, isFamilyFoldKey, type FamilyFoldKey, type KeptFolds } from "@/lib/catalogue/familyFolds";
import type { CatalogueFamily, GameCard, GameCardKind } from "./games.types";

/**
 * Every game there is, three ways.
 *
 * This is what /games/all and the /rules index both were. They were two pages
 * listing the same forty games differently, plus the family accordion here
 * listing them a third way — three indexes of one collection, each reachable
 * from somewhere the others were not, and each quietly able to fall out of
 * step with the rest.
 *
 * One collection, one address, and how it is laid out is in the query.
 * Presentation is a filter.
 */
export function GameCatalogue({
  view,
  families,
  stats,
  signedIn,
  folds = {},
  keepsFolds = false,
  locale = DEFAULT_LOCALE,
}: {
  view: CatalogueView;
  families: CatalogueFamily[];
  /** Which families this member keeps open or shut on the Families tab, from the account; empty for anybody else. */
  folds?: KeptFolds;
  /** Whether there is an account to keep the folds on; otherwise the browser keeps them (`FamilyFold`). */
  keepsFolds?: boolean;
  /**
   * What has been played of every game and family, ALREADY SHAPED FOR THIS
   * READER by `forReader` — a stranger's copy names nobody. Every view draws
   * what it is handed and none of them asks who is reading.
   */
  stats: CatalogueStats;
  /**
   * Whether the reader is a member: the way into a game nobody has played is
   * its board for a member and the door for anybody else.
   */
  signedIn: boolean;
  /** The reader's language: a game's tagline is read in it. */
  locale?: Locale;
}) {
  const say = translatorFor(locale);
  return (
    <section className="flex flex-col gap-4" data-testid="game-catalogue">
      <Tabs tabs={GAMES_TABS} active={view} base="/games" label={say("gamepages.catalogueTabs")} />
      {view === CATALOGUE_VIEWS.list ? <GameList stats={stats} signedIn={signedIn} /> : null}
      {view === CATALOGUE_VIEWS.cards ? (
        // The filters read the query on the client, so they render once that is known.
        <Suspense>
          <GameCards cards={cardsFor(locale)} stats={{ games: stats.games }} signedIn={signedIn} />
        </Suspense>
      ) : null}
      {view === CATALOGUE_VIEWS.families ? <Families families={families} stats={stats} signedIn={signedIn} folds={folds} keepsFolds={keepsFolds} say={say} /> : null}

      {/*
        WHOSE NAMES THESE GAMES ARE, and it is here because the page that
        carried it was deleted.
        
        It sat at the foot of the /rules index — the one page that listed every
        game — and when that index became a view of this one, the notice had to
        come with it or it would have shipped nowhere at all. It is not a note
        about the index; it is a note about the catalogue, and this component
        IS the catalogue, in all three of its arrangements.
      */}
      <section className="flex flex-col gap-2 text-xs text-muted" data-testid="rules-attribution">
        {rulesAttribution(locale).map((paragraph) => (
          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
        ))}
      </section>
    </section>
  );
}

/** Grouped by what they have in common — the view a newcomer should meet first. */
function Families({
  families,
  stats,
  signedIn,
  folds,
  keepsFolds,
  say,
}: {
  families: CatalogueFamily[];
  stats: CatalogueStats;
  signedIn: boolean;
  folds: KeptFolds;
  keepsFolds: boolean;
  say: Say;
}) {
  return (
    <div className="flex flex-col gap-4">
      {families.map((family, index) => {
        /* Open or shut as this reader last left it; a family never toggled follows the first-one-open rule. */
        const open = familyOpenAt(isFamilyFoldKey(family.key) ? folds[family.key] : undefined, index);
        /*
         * A SHUT FAMILY'S GAMES ARE NOT SENT WITH THE PAGE. Every card was drawn into every shut family, twice (the
         * page and the data that hydrates it), so /games was 673 KB of HTML for 132 cards that a reader sees four or
         * five families of; a family's games are asked for when it is first opened (`loadFamilyCards`).
         */
        const shut = !open;
        return (
        <FamilyFold
          key={family.title}
          familyKey={family.key as FamilyFoldKey}
          initialOpen={open}
          load={shut ? loadFamilyCards : undefined}
          saves={keepsFolds}
          className={`${PANEL_CLASS} group`}
          summary={
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-3">
              <FamilyMark family={family.title} size="regular" />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="flex items-baseline gap-2 font-semibold">
                  {say.pairName(family.title, family.kanji).text}
                  {say.pairsWithKanji ? <span className="font-mincho text-xs font-normal opacity-70">{family.kanji}</span> : null}
                  {/*
                    The family's own games. A guest from another family is
                    shown on the shelf but counted at home, so it is said
                    apart rather than added in.
                  */}
                  <span className="text-xs font-normal text-muted" data-testid="lobby-family-count">
                    {shelfCountWords(family.games.length, family.guests.length, say)}
                  </span>
                </span>
                {/*
                  In the summary, so a folded family still says what has
                  happened in it. The one link it can hold — the name of whoever
                  holds most of its crowns — follows the link rather than
                  toggling the family, which is what a link inside a summary
                  does.
                */}
                {/* A family of puzzles has no played-figures: nothing is counted of a solve yet. */}
                {/* Nor does a shelf of guests: its games' figures are their own families'. */}
                {family.games.length === 0 || family.games.every((game) => isPuzzleKind(game.variant)) ? null : (
                  <FamilyStatsLine stats={stats.families[family.key]} />
                )}
              </span>
            </span>
            <span className="text-xs text-muted group-open:hidden">{say("gamepages.show")}</span>
            <span className="hidden text-xs text-muted group-open:inline">{say("gamepages.hide")}</span>
          </summary>
          }
        >
          {shut ? null : <FamilyBody family={family} stats={stats} signedIn={signedIn} say={say} />}
        </FamilyFold>
        );
      })}
    </div>
  );
}

/**
 * The cards, built from the same two tables everything else reads.
 *
 * `kind` comes off the spec rather than being written down a second time, so
 * the bar that narrows by "what wins" cannot drift from what actually wins.
 */
const CARDS_BY_LOCALE = new Map<Locale, GameCard[]>();

function cardsFor(locale: Locale): GameCard[] {
  const made = CARDS_BY_LOCALE.get(locale);
  if (made !== undefined) return made;
  const cards = buildCards(locale);
  CARDS_BY_LOCALE.set(locale, cards);
  return cards;
}

function buildCards(locale: Locale): GameCard[] {
  return EVERY_GAME_KEY.map((variant) => {
    const copy = gameCopyFor(variant, locale);
    // A puzzle is won by nothing: it is solved. Its kind is its own chip on the bar.
    const kind: GameCardKind = isPuzzleKind(variant)
      ? "puzzle"
      : isPartyKind(variant)
      ? "party"
      : isCasualKind(variant)
      ? "casual"
      : isHousekiKind(variant)
      ? "gems"
      : VARIANT_SPECS[variant].flips
        ? "flips"
        : (String(VARIANT_SPECS[variant].winLength ?? 5) as GameCardKind);
    return { variant, label: copy.label, kanji: copy.kanji, tagline: copy.tagline, inspiredBy: copy.inspiredBy, kind };
  });
}
