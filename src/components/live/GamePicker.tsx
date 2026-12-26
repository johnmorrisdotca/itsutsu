"use client";

import { isPuzzleKind } from "@/lib/catalogue/gameKeys";
import { listedGameOf } from "@/lib/catalogue/gameSettings";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { FamilyMark } from "@/components/games/FamilyMark";
import { GameThumb } from "@/components/games/GameThumb";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { OneName } from "@/components/i18n/OneName";
import { boardGamesShownIn } from "@/lib/gomoku/families";
import type { RuleVariant } from "@/lib/gomoku/gomoku.types";
import { RULE_VARIANT_DISPLAY } from "@/lib/gomoku/variants.constants";
import { variantCopy } from "@/lib/gomoku/variantCopy";
import { familyBlurb } from "@/lib/gomoku/familyCopy";

import type { PuzzleKind } from "@/lib/puzzles/puzzles.types";

import { PUZZLE_SHELVES, ROW_FAMILIES, SET_UP_FAMILIES, familyShown, gameForFamilyClick, type Family } from "./picker";
import { PuzzleShelf } from "./PuzzleShelf";
import { PickMark } from "./PickMark";
import {
  FAMILY_COLUMN,
  FAMILY_ROW,
  FAMILY_TILES,
  PICK_CARD,
  PICK_CHIP,
  PICK_CHIP_OPEN,
  PICK_CHIP_SHUT,
  PICK_GAMES_PANEL,
  PICK_TILE,
  PICK_TILE_GRID,
  PICK_TILE_NAME,
} from "./picker.constants";

/** Which way an arrow key moves along the family row. Home and End are the ends. */
const STEPS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 };

/**
 * Choosing the game, as two rows rather than a dropdown.
 *
 * The owner asked for the dropdown to go — "we should show all the families of
 * board images with text… much better than a dropdown" — and then, when the
 * room it would take was put to him, decided the shape himself: "list out the
 * families with icons… and clicking on a family changes the row below it with
 * the variants of that family."
 *
 * So: MASTER AND DETAIL, in two rows.
 *
 *   Row one   every family, always, each with the mark /games draws for it.
 *             It never scrolls and never collapses, because seeing the whole
 *             of the choice is the point of it. Eleven of them wrapped onto a
 *             second line at a desk; eight fit on one since the merge of
 *             2026-09-22, which is what the owner was after in asking for "less
 *             categories".
 *   Row two   the games of the open family, each with the board it is
 *             actually played on, its name and what it is.
 *
 * Thirty-nine games as thirty-nine tiles would be the long scrolling page
 * the owner has asked more than once not to be given. Two rows is a screenful, and
 * it reaches any game in two actions — one, when the family is already open,
 * which it is on arrival because the open family is the chosen game's own.
 * The dropdown took two. Nothing here is slower than what it replaces.
 *
 * THE NAMES HERE ARE NOT LINKS, and that is the rule kept rather than broken.
 * "If you see a name of a game, it's clickable" has one exception already
 * written down for it — a select's `<option>`, and the autocomplete suggestion
 * that is "the `<option>` case wearing different markup": choosing it IS the
 * way to that game, which is the same promise kept another way. A radio in a
 * picker is that case again. An <a> inside the <label> would also swallow the
 * click that chooses, so a link here would cost the control to keep a promise
 * the control already keeps. The way to READ about a game is on this page as
 * well — "Every game there is", above the panel.
 *
 * Worth knowing: `gameLinks.coverage.test.ts` never sees this either way. It
 * looks for a label printed into a text position, and this one goes through
 * `<OneName en={copy.label}>` as a prop — as `Paired` does on the /games cards. That
 * is the gate's scope rather than a hole opened here, but it is the reason
 * this paragraph exists instead of a green test.
 *
 * WHY THE PICTURES ARE THE THUMBNAILS. `public/art/games/thumbs/<variant>.jpg`
 * is 140px and three to five kilobytes, cut once by `pnpm art:thumbs` from the
 * board screenshot every game already has. The full boards are 712px and
 * fifty kilobytes each: eight of those on one screen is most of a megabyte to
 * draw eight squares seventy pixels wide, and nothing on this site may cost it
 * extra money. GameThumb is the same component every other list uses, so a
 * game looks the same here as it does on /play and /games.
 */
export function GamePicker({
  value,
  onChange,
  disabled = false,
  label,
  underFamilies,
  puzzle = null,
  onPuzzle,
}: {
  /** The chosen game, as its variant key. */
  value: string;
  onChange: (variant: string) => void;
  disabled?: boolean;
  /** What the group is called — "Game" on the screen that is choosing one. */
  label: string;
  /**
   * Drawn straight under the row of families, above the games of the open one:
   * the board and its sizes, on the set-up screen.
   *
   * THERE BECAUSE THE FAMILY ROW NEVER CHANGES HEIGHT AND THE GAMES DO. The owner,
   * 2026-09-22: "put the board below the first row. The first row is always one
   * row. Putting it below the 2nd row causes it to shift up and down, and the
   * 2nd row has more than 1 row. which then possibly shifts the board out of
   * view." Under the games, the board sat one line lower for Races than for
   * Drops' three rows of eight — and moved as the reader clicked from family to
   * family. Under the families it is always the same distance from the top.
   */
  underFamilies?: ReactNode;
  /**
   * The puzzle chosen instead of a game, or null while a game is. The screen
   * that holds the whole choice (`SetUpGame`) owns it, because a puzzle turns
   * the whole screen and not just this control — see `PuzzleShelf`.
   */
  puzzle?: PuzzleKind | null;
  /** Choosing a puzzle, or null to go back to a game. Without it the row offers no puzzles. */
  onPuzzle?: (kind: PuzzleKind | null) => void;
}) {
  /*
   * The open family is a READING of the chosen game.
   *
   * A separate `browsing` state was once the bug: the row of families could
   * say one thing while the chosen game said another, so clicking Drops from
   * Hex gave the eight drop games over Hex's boards and a heading still
   * reading "Hex ヘックス · 13×13 Medium". A family click chooses that
   * family's game — see `gameForFamilyClick` — so the two cannot come apart.
   *
   * `browsing` is back, and cannot be that bug again. A game may be shown on
   * two shelves (Mini Reversi lives under Flips and is listed under Small
   * boards), and a reader who picked it from Small boards must stay on Small
   * boards. So the last family clicked is remembered, but `familyShown`
   * honours it only while that family shows the chosen game and falls back to
   * the game's home otherwise: the open family always holds the chosen game.
   */
  const speaker = usePageTranslations();
  const [browsing, setBrowsing] = useState<string | null>(null);
  const family = familyShown(value, browsing);
  /*
   * A family of puzzles is open exactly when a puzzle is chosen: a READING of
   * the screen's own answer, like the family above, and never a second state
   * beside it. A second state was this file's first bug, and the puzzles
   * brought it back once (0.285.2): the Numbers tile lit while the heading,
   * the board and Begin went on describing the last game.
   */
  const shelves = onPuzzle === undefined ? SET_UP_FAMILIES : ROW_FAMILIES;
  const puzzles = puzzle === null ? null : (PUZZLE_SHELVES.find((shelf) => (shelf.games as string[]).includes(listedGameOf(puzzle))) ?? null);
  const opened = puzzles ?? family;
  const tagline = value in RULE_VARIANT_DISPLAY ? variantCopy(value as RuleVariant, speaker.locale).tagline : undefined;
  // The chosen game when this shelf is not its home, for the "also under" on the line under the games.
  const chosenShown = puzzles === null ? boardGamesShownIn(family).find((shown) => shown.variant === value) : undefined;
  const chosenGuest = chosenShown?.listed === "shelf" ? chosenShown : undefined;

  /*
   * A click on a family chooses its game; a click on the family already open
   * does nothing. Both halves are `gameForFamilyClick`, tested in picker.ts.
   */
  const openFamily = (entry: Family) => {
    if (PUZZLE_SHELVES.includes(entry)) {
      // The shelf's first puzzle: a party game on it (Cards' family games) is set up at its own table.
      if (entry !== puzzles) onPuzzle?.((entry.games.find(isPuzzleKind) ?? entry.games[0]) as PuzzleKind);
      return;
    }
    onPuzzle?.(null);
    setBrowsing(entry.key);
    const next = gameForFamilyClick(entry, value);
    if (next !== null) onChange(next);
  };

  /*
   * ONE TAB STOP FOR ELEVEN FAMILIES. A row of eleven focusable buttons would
   * put eleven stops between the reader and the games, which on a form with
   * six more controls under it is most of a minute of tabbing. The open one
   * is the only one in the tab order and the arrows move along the row, which
   * is how a tab strip behaves everywhere else and how the radio group below
   * behaves for free.
   */
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  function travel(event: KeyboardEvent, at: number) {
    const step = STEPS[event.key];
    const to =
      step !== undefined
        ? (at + step + shelves.length) % shelves.length
        : event.key === "Home"
          ? 0
          : event.key === "End"
            ? shelves.length - 1
            : -1;
    if (to === -1) return;
    event.preventDefault();
    /*
     * Arrows choose, the way a click does. This is a tab strip with automatic
     * activation, which the ARIA practices recommend where the panel is cheap
     * to draw — and it has to be the same act as a click, or the keyboard
     * would have the browse-without-choosing behaviour that was the bug.
     */
    openFamily(shelves[to]);
    chips.current[to]?.focus();
  }

  return (
    <fieldset className="flex min-w-0 flex-col gap-1.5" data-testid="shared-rules-variant">
      {/*
        From a laptop the heading is drawn over the families' own column instead
        (below), so it sits on the line the board's "Board" heading sits on. As
        the fieldset's legend it was above the whole row, and the sizes' heading,
        which is inside the row, stood a line lower. The owner, 2026-09-24: "RHS Board
        column starts lower than the LHS Game. That needs to be fixed."
      */}
      <legend className="mb-0.5 text-sm text-ink-soft lg:sr-only">{label}</legend>

      {/*
        ROW ONE, AND ON A DESK IT IS THE BOARD'S ROW TOO. The owner, 2026-09-22:
        "In Desktop, the Top row can actually be the LHS of the board, in 2
        columns… LHS is 2 columns of the Game, MIDDLE is the board, and RHS is
        the Size boards. this can all be FIRST ROW now. since it won't change
        size. 2nd row is the Game variants that can be chosen."

        The families are the one part of this screen that never changes size —
        eight tiles, whichever is open — so they can stand beside the board
        without the board ever moving. From a laptop's width they are two
        columns to the board's left and the sizes are to its right (both in
        `underFamilies`); below that the families are a row of tiles and the
        board sits under them, still above the games that DO change height.
      */}
      <div className={FAMILY_ROW}>
      <div className={FAMILY_COLUMN}>
      <span aria-hidden="true" className="mb-0.5 hidden text-sm text-ink-soft lg:block">
        {label}
      </span>
      <div role="tablist" aria-label={speaker("live.familiesLabel")} className={FAMILY_TILES}>
        {shelves.map((entry, at) => {
          const showing = entry.title === opened.title;
          return (
            <button
              key={entry.title}
              ref={(node) => {
                chips.current[at] = node;
              }}
              type="button"
              role="tab"
              id={`family-tab-${at}`}
              aria-selected={showing}
              aria-controls="family-games"
              tabIndex={showing ? 0 : -1}
              /*
               * Inert while a game is being created, like the radios below
               * it. It was not, which meant the game could still be changed
               * in the moment between pressing Start and the game existing.
               */
              disabled={disabled}
              onClick={() => openFamily(entry)}
              onKeyDown={(event) => travel(event, at)}
              className={`${PICK_CHIP} ${showing ? PICK_CHIP_OPEN : PICK_CHIP_SHUT}`}
              data-testid="set-up-family"
              data-family={entry.title}
              data-open={showing ? "true" : "false"}
            >
              <FamilyMark family={entry.title} size="regular" />
              {/*
                One language, one line, under the mark. The kanji used to
                follow the name from a laptop up, and "Pieces and twists" took
                two lines in its tile; the owner asked for the label under an icon
                to be English on one row. For a Japanese reader `OneName` gives
                the kanji as the whole label, so this never hides their only
                copy of the name.
              */}
              <span className={PICK_TILE_NAME}>
                <OneName en={entry.title} kanji={entry.kanji} wrap />
              </span>
              {/*
                A dot used to mark the family holding the chosen game, for a
                reader who had browsed away from it. Nobody can be away from
                it now — the open family IS the chosen game's — so the dot
                would sit on the lit chip every time and mark nothing. It went
                with the state that made it necessary.
              */}
            </button>
          );
        })}
      </div>
      </div>

      {/* The board and its sizes, or the chosen puzzle's picture: whichever the screen is setting up. */}
      {underFamilies}
      </div>

      {/*
        ROW TWO, AND IT HANGS OFF ROW ONE RATHER THAN SITTING UNDER IT.

        The owner: "The top row group should have some space of differentiation
        between the games below row." Eleven chips wrap to two lines, so the
        games were a third line of boxes at the same rhythm and the eye read
        three rows of one thing. The rule down the left and the indent say
        these belong to the chip above — an indent costs no height, which
        matters because the Start button has twenty-one pixels of margin
        above an iPad's fold and this whole block is new.

        `role="tabpanel"` moved out here with the container, so what the
        family chip controls is the family's description AND its games, which
        is what it actually controls.
      */}
      <div
        role="tabpanel"
        id="family-games"
        aria-labelledby={`family-tab-${shelves.indexOf(opened)}`}
        /*
          The rule and indent from 640px, where the board sits beside its sizes
          or beside the families and the games need telling apart from them. On
          a phone the board and its sizes already stand between the two, and the
          indent would make a game tile narrower than the family tile above it.
        */
        className={`mt-1 flex min-w-0 flex-col gap-1.5 sm:border-l-2 sm:border-rule-strong sm:pl-2.5 ${PICK_GAMES_PANEL}`}
        data-testid="set-up-family-games"
      >
        {/*
          WHAT THIS FAMILY IS. The owner: "Also would be good to see descriptions
          for these categories of games." The line is the one `SET_UP_FAMILIES`
          already carries and /games already prints, so there is no second
          copy of it to drift — and it doubles as the label that makes the
          indent legible without a heading.

          Two lines on this control and no more: what the family is, here,
          and what the chosen game is, under the grid.
        */}
        {puzzles !== null && puzzle !== null ? (
          <PuzzleShelf family={puzzles} chosen={puzzle} onChoose={(kind) => onPuzzle?.(kind)} disabled={disabled} />
        ) : (
        <>
        <span className="min-h-[3lh] text-xs leading-snug text-muted" data-testid="set-up-family-blurb">
          {familyBlurb(family, speaker.locale)}
        </span>
        <div className={PICK_TILE_GRID}>
        {boardGamesShownIn(family).map((shown) => {
          const game = shown.variant;
          const copy = RULE_VARIANT_DISPLAY[game];
          return (
            <label
              key={game}
              className={`${PICK_CARD} ${PICK_TILE} cursor-pointer`}
              data-testid="set-up-variant"
              data-variant={game}
              data-chosen={game === value ? "true" : "false"}
              data-listed={shown.listed}
            >
              <input
                type="radio"
                name="set-up-variant"
                value={game}
                checked={game === value}
                disabled={disabled}
                onChange={() => onChange(game)}
                className="peer sr-only"
              />
              <GameThumb variant={game} size="regular" />
              {/*
                THE BOARD AND ITS NAME UNDER IT, as a family's tile has them —
                the same box, so the games of a family are a row of the same
                things as the families above them. The owner, 2026-09-24: "redesigned
                to be as wide as the Family boxes… where we have the icon and the
                Text below". The name has two lines' room and never makes its
                tile taller; `title` carries it whole should one ever need more.

                A game shown on a second shelf used to say "also under Turn and
                take" on a line of its own in its card. A tile has no third line
                to give it, so it is said on the line under the games, for the
                game chosen — where a reader deciding about it is looking.
              */}
              <span className={`${PICK_TILE_NAME} font-medium`} title={copy.label}>
                <OneName en={copy.label} kanji={copy.kanji} wrap />
              </span>
              <PickMark className="absolute top-1.5 right-1.5 size-5" />
            </label>
          );
        })}
        </div>

        {/* What the chosen GAME is, inside the family's block with its games. */}
        {tagline !== undefined ? (
          <span className="text-xs leading-snug text-muted" data-testid="set-up-variant-hint">
            {tagline}
            {chosenGuest !== undefined ? (
              <>
                {" "}
                <span data-testid="set-up-variant-home">
                  {speaker("setup.alsoUnder", {
                    family: speaker.pairName(chosenGuest.home.title, chosenGuest.home.kanji).text,
                  })}
                </span>
              </>
            ) : null}
          </span>
        ) : null}
        </>
        )}
      </div>
    </fieldset>
  );
}
