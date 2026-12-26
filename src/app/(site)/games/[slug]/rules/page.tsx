import type { Metadata } from "next";
import { withWords } from "@/components/i18n/PageWords";
import { OpenSourceCredit } from "@/components/games/OpenSourceCredit";
import { GAME_SIDE_COLUMN } from "@/components/games/games.constants";
import Link from "@/components/ui/Link";
import { notFound } from "next/navigation";

import { PlayButton } from "@/components/games/PlayButton";
import { PageTitle } from "@/components/layout/Headings";
import { Page } from "@/components/layout/Page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PANEL_CLASS, SECTION_TITLE } from "@/components/ui/ui.constants";
import { casualRulesPage } from "@/lib/casual/casualRulesPage";
import { housekiRulesPage } from "@/lib/houseki/housekiRulesPage";
import { gamePath, casualKindFor, housekiKindFor, historyPath, partyKindFor, passAndPlayPath, puzzleFor, setUpPath, slugFor, variantFor } from "@/lib/gomoku/slugs";
import { partyRulesPage } from "@/lib/party/partyRulesPage";

import { EVERY_GAME_KEY, gameCopyOf } from "@/lib/catalogue/gameKeys";
import { puzzleRulesPage } from "@/lib/puzzles/puzzleRulesPage";
import { PUZZLE_KINDS } from "@/lib/puzzles/puzzles.constants";
import { KumimojiTiles } from "@/components/puzzles/KumimojiTiles";
import { SuidoPieceGuideLazy } from "@/components/puzzles/SuidoPieceGuideLazy";
import { TenkaWorldTable } from "@/components/party/tenka/TenkaWorldTable";
import { PARTY_KINDS } from "@/lib/party/party.constants";
import { currentTranslations } from "@/lib/i18n/currentLocale";
import type { Paired } from "@/lib/i18n/i18n.types";
import { rulesPageFor } from "@/lib/learn/rulesPage";
import { cubeGuideCopy } from "@/lib/learn/cubeMethod";
import { guidesFor, guideWords } from "@/lib/learn/strategy";
import { GameTrail } from "@/components/games/GameTrail";
import { titleWithKanji } from "@/components/games/pageTitles";

export async function generateMetadata({ params }: PageProps<"/games/[slug]/rules">): Promise<Metadata> {
  const { slug } = await params;
  const say = await currentTranslations();
  const copy = gameCopyOf(variantFor(slug) ?? puzzleFor(slug) ?? partyKindFor(slug) ?? casualKindFor(slug) ?? housekiKindFor(slug) ?? "", say.locale);
  const rules = titleWithKanji(say, "gamepages.rules", "規則");
  return { title: copy === null ? rules : `${copy.label} · ${rules}` };
}

export function generateStaticParams() {
  // A puzzle's rules are a document under it, as a game's are.
  return EVERY_GAME_KEY.map((variant) => ({ slug: slugFor(variant) }));
}

/**
 * One section of the template, headed in the LOCALE + JP pattern: the word
 * switches with the reader's language and the kanji beside it does not —
 * unless the reader's own language is written in that script, in which case
 * there is no second copy to show. `pair` decides that; this only draws it.
 */
function Part({ heading, lines }: { heading: Paired; lines: string[] }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className={`flex items-baseline gap-2 ${SECTION_TITLE}`}>
        {heading.text}
        {heading.kanji !== null ? (
          <span className="font-mincho text-xs normal-case tracking-normal">{heading.kanji}</span>
        ) : null}
      </h2>
      <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}

/**
 * One game's rules, at /games/<slug>/rules, in the template every game shares.
 *
 * A FACET RATHER THAN A NAMESPACE. These pages were /rules/<slug>, with an
 * index of their own at /rules, and the rules page was doubling as the game's
 * front door — every game's name on this site led here, so the ladder, the
 * record and the family had all been piled onto it because there was nowhere
 * else a reader could reach them from. The game has its own address now, one
 * segment up, and it carries all of that. This page is what it was named for:
 * the document.
 *
 * Still prerendered, and it still must be. Nothing here reads the database,
 * and that is the property to keep: `generateStaticParams` with no `export
 * const dynamic` means the whole page is built ahead of time, and a database
 * read in one asks at build time a question only a running site can answer.
 * The build died on /rules/drop-four for exactly that and nothing deployed at
 * all. The panels that need a database are on the game's front door, each
 * behind its own `connection()`.
 */
async function RulesPage({ params }: PageProps<"/games/[slug]/rules">) {
  const { slug } = await params;
  /*
   * A puzzle's rules in the game's template: Object, Board, Play, House,
   * built by `puzzleRulesPage` from the puzzle's own spec and copy. It has
   * no record to link, and only the cube has a guide on the learning shelf
   * (its method, `/learn/cube`).
   */
  const puzzle = puzzleFor(slug);
  // And a party game's, built by `partyRulesPage` from its own spec and copy, with no record to link either.
  const party = puzzle === null ? partyKindFor(slug) : null;
  // And a casual game's, built by `casualRulesPage` the same way.
  const casual = puzzle === null && party === null ? casualKindFor(slug) : null;
  // And a Houseki game's, built by `housekiRulesPage` the same way.
  const houseki = puzzle === null && party === null && casual === null ? housekiKindFor(slug) : null;
  const variant = puzzle === null && party === null && casual === null && houseki === null ? variantFor(slug) : null;
  if (puzzle === null && party === null && casual === null && houseki === null && variant === null) notFound();
  const key = puzzle ?? party ?? casual ?? houseki ?? variant!;
  const say = await currentTranslations();
  const page = puzzle !== null ? puzzleRulesPage(puzzle, say) : party !== null ? partyRulesPage(party, say) : casual !== null ? casualRulesPage(casual, say) : houseki !== null ? housekiRulesPage(houseki, say) : rulesPageFor(variant!, say);
  // A game's strategy guides; the cube's method, which is a guide of its own (`/learn/cube`).
  const guides =
    variant !== null
      ? guidesFor(variant).map((guide) => ({ href: `/learn/${guide.slug}`, title: guideWords(guide, say).title, summary: guideWords(guide, say).summary }))
      : puzzle === "cube"
        ? [{ href: "/learn/cube", title: cubeGuideCopy(say).title, summary: cubeGuideCopy(say).lead }]
        : [];
  /*
   * The game's own name. It has no dictionary entry and wants none — a name
   * is not translated — but the site already carries its Japanese in the
   * kanji beside it, so a Japanese reader is shown that and nothing after it.
   */
  const name = say.pairName(page.title, page.kanji);
  const played = say.pair(say("rules.everyGamePlayed", { game: name.text }), "棋譜");
  const learn = say.pair(say("rules.learn"), "学び");

  return (
    <Page>
      <SiteHeader />
      {/*
        The side column stands level with the title from a laptop, as on the
        game's own page (the owner, 2026-09-24: "flush next to header"), rather than
        starting under it.
      */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <PageTitle
            title={name.text}
            kanji={name.kanji ?? ""}
            crumb={
              <>
                {/*
                  THREE STEPS, AND THE FIRST ONE IS WHY.

                  Up to the GAME, not across to an index of rules: there is no
                  index of rules any more, a game's rules belong to the game, and
                  the way to another game's rules is through that game. The trail
                  reads Games / name / Rules because that is what the address
                  says, and this is where the word "Rules" goes on being said,
                  which is why taking the bar's entry out did not leave its
                  phrase with nothing to name.

                  AND THE CATALOGUE COMES FIRST BECAUSE OF WHO ELSE READS THIS
                  PAGE. This address is open without an invite and the game's own
                  page beside it is not — the hub carries the ladder and the
                  standings, which are members' names and figures. So for a
                  stranger, the middle step of this trail is a door and the first
                  one is the only way onward the site can actually honour. A page
                  that is public must have a public way out of it, or it is a
                  room with one exit that is locked.
                */}
                <GameTrail
                  root={say("nav.games")}
                  rootTestId="rules-to-games"
                  game={{ label: name.text, href: gamePath(key), testId: "rules-up" }}
                  steps={[{ label: say("nav.rules") }]}
                />
              </>
            }
          >
            <p className="text-sm font-medium">{page.tagline}</p>
            <p className="text-xs text-muted italic">
              {/*
                The flag sits with the sentence about where the game is from,
                because that is the sentence it is a picture of. Hidden from a
                screen reader: the country is already said in the prose, and
                an emoji read aloud in the middle of it only interrupts.
              */}
              {page.from !== null ? (
                <span
                  className="mr-1.5 not-italic"
                  aria-hidden="true"
                  title={say("rules.from", { country: page.from.country })}
                  data-testid="origin-flag"
                  data-country={page.from.code}
                >
                  {page.from.flag}
                </span>
              ) : null}
              {page.origin}
            </p>
            {page.inspiredBy !== undefined ? (
              <p className="text-xs text-muted" data-testid="inspired-by">
                {say("rules.inspiredBy", { name: page.inspiredBy })}
              </p>
            ) : null}
            {/*
              A player arrives knowing one name for a game, and it is often not
              ours. Saying the others here is what lets them recognise it.
            */}
            {page.alsoKnownAs.length > 0 ? (
              <p className="text-xs text-muted" data-testid="also-known-as">
                {say("rules.alsoKnownAs", { names: page.alsoKnownAs.join(", ") })}
              </p>
            ) : null}
          </PageTitle>
        <article className={`${PANEL_CLASS} flex min-w-0 flex-1 flex-col gap-6`} data-testid="rules-page">
          <Part heading={say.pair(say("rules.object"), "目的")} lines={page.object} />
          <Part heading={say.pair(say("rules.board"), "盤")} lines={page.board} />
          <Part heading={say.pair(say("rules.play.title"), "手順")} lines={page.play} />
          <Part heading={say.pair(say("rules.house"), "細則")} lines={page.house} />
          {/* A Gomoji's other languages and word lists, a section each, on the one rules page the one game has (`gameSettings.ts`). */}
          {(page.settings ?? []).map((setting) => (
            <div key={setting.id} id={setting.id} data-testid="rules-setting">
              <Part heading={say.pairName(setting.heading, setting.kanji)} lines={setting.lines} />
            </div>
          ))}
          <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
            {/*
              The ways out that are not "start one", which is the big Play under
              the picture. Short here, because the
              game's own page carries every one of them in full one segment up.
              This is the document; a document that tries to be the hub as well
              is how /rules/<slug> ended up with a ladder bolted to it.
            */}
            {variant !== null ? (
              <Link
                href={historyPath(variant)}
                className="text-sm underline-offset-2 hover:underline"
                data-testid="rules-record-link"
              >
                {played.text}{" "}
                {played.kanji !== null ? <span className="font-mincho">{played.kanji}</span> : null}
              </Link>
            ) : null}
            {/*
              Somewhere outside this site that can contradict us. A rules page
              is only worth trusting if it can be checked, and the article is
              also where a reader goes for the history this page has no room
              for.
            */}
            {page.wikipedia !== null ? (
              <a
                href={page.wikipedia}
                target="_blank"
                rel="noreferrer noopener"
                className="text-xs text-muted underline-offset-2 hover:underline"
                data-testid="wikipedia-link"
              >
                {say("rules.wikipedia", { game: name.text })}
              </a>
            ) : null}
          </p>
        </article>
        {/* Kumimoji's two sets of tiles, counted and drawn, and every form a kana tile plays as: see `KumimojiTiles`. */}
        {puzzle === PUZZLE_KINDS.kumimoji ? <KumimojiTiles /> : null}
        {/* Suido's pieces, each drawn by the package: the small ones, the big ones and every family of big piece, in the browser only (`SuidoPieceGuideLazy`). */}
        {puzzle === PUZZLE_KINDS.suido ? <SuidoPieceGuideLazy /> : null}
        {/* Tenka's world: its continents, their bonuses and their territories, from the table the rules read. */}
        {party === PARTY_KINDS.tenka ? <TenkaWorldTable say={say} /> : null}
        </div>

        {/*
          `contents` on a phone, so the picture and its Play can come first,
          above the title, as on the game's own page, while the guides stay
          last; a column of its own from a laptop.
        */}
        <aside className={`${GAME_SIDE_COLUMN} contents lg:flex lg:flex-col lg:gap-4`}>
          {/*
            Always shown. Whether the file is there is settled by the New Game
            Gate before anything ships, so there is nothing to ask while
            serving the page — and asking meant a filesystem read whose answer
            depends on how the deployment lays out `public/` rather than on
            anything here.
          */}
          <figure className={`${PANEL_CLASS} order-first flex flex-col gap-2 lg:order-none`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a static screenshot with no need of optimisation */}
            <img
              src={page.image}
              alt={say("rules.imageAlt", { game: name.text })}
              className="w-full rounded-lg"
            />
            {/* The one big Play, under the picture, as on the game's page; see `PlayButton`. */}
            {/* A party game is set up at its table, the one way to play it; every other game at its set-up. */}
            <PlayButton href={party !== null ? passAndPlayPath(party) : setUpPath(key)} testId="rules-play" label={say("rules.play.button")} />
          </figure>
          {guides.length > 0 ? (
            <section className={`${PANEL_CLASS} flex flex-col gap-2`} data-testid="rules-learn">
              <h2 className={SECTION_TITLE}>
                {learn.text}{" "}
                {learn.kanji !== null ? (
                  <span className="font-mincho normal-case tracking-normal">{learn.kanji}</span>
                ) : null}
              </h2>
              <ul className="flex flex-col gap-2 text-sm">
                {guides.map((guide) => (
                  <li key={guide.href}>
                    <Link href={guide.href} className="font-semibold underline-offset-2 hover:underline">
                      {guide.title}
                    </Link>
                    <p className="text-xs text-muted">{guide.summary}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <OpenSourceCredit game={key} />
        </aside>
      </div>
  </Page>
  );
}

export default withWords("games/[slug]/rules", RulesPage);
