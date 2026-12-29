import type { Say } from "@/lib/i18n/messages.types";
import type { PhraseKey } from "@/lib/i18n/i18n.constants";
import { countValues } from "@/lib/i18n/formats";
import { GameName } from "@/components/games/GameName";
import { gameArtPath } from "@/lib/gomoku/artwork";

import { familyBlurb } from "@/lib/gomoku/familyCopy";
import { FamilyMark } from "@/components/games/FamilyMark";
import { FigureTable as Table } from "@/components/about/FigureTable";
import { GAME_FAMILIES, familyPagePath } from "@/lib/gomoku/families";
import { familyCountWords } from "@/lib/gomoku/familyWords";
import { RULE_VARIANT_LIST, VARIANT_SPECS, boardSizesFor } from "@/lib/gomoku/gomoku.constants";
import { RULE_VARIANT_DISPLAY } from "@/lib/gomoku/variants.constants";
import { EVERY_GAME_KEY, isPuzzleKind } from "@/lib/catalogue/gameKeys";
import type { PuzzleKind } from "@/lib/puzzles/puzzles.types";
import { puzzleName } from "@/lib/puzzles/puzzleCopy";
import Link from "@/components/ui/Link";

import { rich } from "./about.links";
import type { AboutSection } from "./about.constants";
import { ABOUT_CHAPTERS } from "./about.chapters";

/**
 * WHAT IS ACTUALLY HERE, COUNTED RATHER THAN CLAIMED.
 *
 * Every figure on this page comes out of the same constants the catalogue is
 * drawn from, and not one of them is typed into the prose. The reason is the
 * sentence that stood in the sites table until today, which put the size of
 * this site at about thirty-five. It was right when it was written and it had
 * been ten short for months. A count in prose is a fact with no way of
 * noticing that it has stopped being one, and this is the page somebody reads
 * to decide whether the site is worth an account.
 *
 * `about.coverage.test.ts` holds the rule for the whole page.
 */

const PUZZLE_TOTAL = EVERY_GAME_KEY.filter(isPuzzleKind).length;

export function catalogueCounts(say: Say) {
  return {
    games: say.number(EVERY_GAME_KEY.length - PUZZLE_TOTAL),
    puzzles: say("count.puzzle", countValues(say.locale, PUZZLE_TOTAL)),
  };
}

/** Games whose rules came from a game published elsewhere; the rest are this site's own. */
const OURS = RULE_VARIANT_LIST.filter((variant) => RULE_VARIANT_DISPLAY[variant].inspiredBy === undefined);

/** Every board every game is offered on, added up: the number of different games you can actually set up. */
const SET_UPS = RULE_VARIANT_LIST.reduce((total, variant) => total + boardSizesFor(variant).length, 0);

/** Games with a board of their own to choose from, rather than one fixed board. */
const CHOICE_OF_BOARD = RULE_VARIANT_LIST.filter((variant) => boardSizesFor(variant).length > 1).length;

/** The families devoted to puzzles for one. */
const PUZZLE_FAMILIES = GAME_FAMILIES.filter((family) => family.games.length > 0 && family.games.every(isPuzzleKind));

/** How many of the games are decided by something other than a line of stones. */
const NOT_A_LINE = RULE_VARIANT_LIST.filter((variant) => {
  const spec = VARIANT_SPECS[variant];
  return spec.flips || spec.camps || spec.connects || spec.checkers || spec.go || spec.chineseCheckers;
}).length;

const families = (say: Say) => (
  <Table
    head={[say("about.catalogue.headFamily"), say("about.catalogue.headGames"), say("about.catalogue.headDecides")]}
    rows={GAME_FAMILIES.map((family) => [
      <span key={family.key} className="flex items-center gap-2">
        <FamilyMark family={family.title} size="small" />
        <Link href={familyPagePath(family)} className="underline decoration-rule underline-offset-2">
          {say.pairName(family.title, family.kanji).text}
        </Link>
        {say.pairsWithKanji ? <span className="font-mincho text-xs opacity-70">{family.kanji}</span> : null}
      </span>,
      familyCountWords(family, say),
      <span key={`${family.key}-blurb`} className="text-muted">
        {familyBlurb(family, say.locale)}
      </span>,
    ])}
    caption={say("about.catalogue.families", { families: String(GAME_FAMILIES.length) })}
  />
);

export const catalogueSection = (say: Say): AboutSection => ({
  id: "catalogue",
  title: say("about.catalogue.title"),
  chapter: ABOUT_CHAPTERS.games,
  kanji: "目録",
  paragraphs: [
    rich(say, "about.catalogue.a", {
      ...catalogueCounts(say),
      families: say.number(GAME_FAMILIES.length),
      setups: SET_UPS,
      choice: CHOICE_OF_BOARD,
    }),
    rich(say, "about.catalogue.b", { notLine: NOT_A_LINE }),
    rich(say, "about.catalogue.c", { games: RULE_VARIANT_LIST.length, ours: OURS.length, others: RULE_VARIANT_LIST.length - OURS.length }),
    rich(say, "about.catalogue.d", {
      families: say.list(PUZZLE_FAMILIES.map((family) => say.pairName(family.title, family.kanji).text)),
    }),
    rich(say, "about.catalogue.e"),
  ],
  figures: { 0: families(say) },
});

const NUMBERS = GAME_FAMILIES.find((family) => family.key === "numbers")!;

export const NUMBER_ARTICLES = {
  numberPlace: "about.numbers.numberPlace",
  jigsaw: "about.numbers.jigsaw",
  diagonal: "about.numbers.diagonal",
  sumCages: "about.numbers.sumCages",
  moreOrLess: "about.numbers.moreOrLess",
  towers: "about.numbers.towers",
  meikyuu: "about.numbers.meikyuu",
  tobiishi: "about.numbers.tobiishi",
} as const satisfies Partial<Record<PuzzleKind, PhraseKey>>;

export const numbersSection = (say: Say): AboutSection => ({
  id: "numbers-puzzles",
  title: NUMBERS.title,
  kanji: NUMBERS.kanji,
  chapter: ABOUT_CHAPTERS.games,
  paragraphs: [familyBlurb(NUMBERS, say.locale)],
  figures: {
    0: (
      <div className="space-y-6">
        {NUMBERS.games.filter((kind): kind is keyof typeof NUMBER_ARTICLES => kind in NUMBER_ARTICLES).map((kind) => (
          <article key={kind} className="grid gap-3 border-t border-rule pt-6 sm:grid-cols-[minmax(0,1fr)_14rem] sm:gap-6">
            <div>
              <h3 className="mb-2 text-lg font-medium">
                <GameName variant={kind} kanji />
              </h3>
              <p className="text-[0.95rem] leading-relaxed text-ink-soft">{say(NUMBER_ARTICLES[kind])}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- the full board is already a static JPEG */}
            <img
              src={gameArtPath(kind)}
              alt={puzzleName(kind, say.locale)}
              loading="lazy"
              decoding="async"
              className="aspect-square w-full max-w-64 justify-self-center rounded-lg"
            />
          </article>
        ))}
      </div>
    ),
  },
});
