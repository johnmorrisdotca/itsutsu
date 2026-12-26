"use client";

import type { PictureSize } from "@/components/games/games.types";
import { pictureBox } from "@/components/games/picture";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { RATING_REFUSAL_DISPLAY } from "@/lib/rating/rateable.constants";

import { PickMark } from "./PickMark";
import { SetUpFold } from "./SetUpFold";
import { SET_UP_KANJI } from "./live.constants";
import { PICK_CARD, PICK_FACT, PICK_ICON, PICK_PAIR, RATED_TILES } from "./picker.constants";
import type { RatedPickerProps } from "./picker.types";

/**
 * Whether the game counts, as two tiles: Rated and Friendly, each saying what
 * it means. The select put both answers behind one closed line, and a reader
 * had to open it to learn there were two.
 *
 * The same values as that select, through the same `change({ rated })`.
 *
 * WHERE THE ANSWER IS ALREADY SETTLED, THE FACT, NOT A CONTROL. A fork with
 * nobody to hand the second seat to becomes a game at one screen, and a game at
 * one screen cannot move a rating — `RulesForm` explains why a choice there
 * would be taken and thrown away. The select was simply left out in that case
 * and the fold's summary said "Will not count"; the drawer now says it too, in
 * the words the rating notice already uses, where the tiles would have been.
 */
export function RatedPicker({ value, refused, onChange, disabled = false }: RatedPickerProps) {
  const speaker = usePageTranslations();
  const say = speaker;

  if (refused !== null) {
    const copy = RATING_REFUSAL_DISPLAY[refused];
    return (
      <div className="flex min-w-0 flex-col gap-1.5" data-testid="set-up-rated-fact" data-refused={refused}>
        <span className="text-sm text-ink-soft">{say("setup.ratings")}</span>
        <div className={`${PICK_FACT} gap-2.5 p-2`}>
          <LevelIcon size="regular" />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-sm font-medium">
              {say(copy.playing)}
              {speaker.pairsWithKanji ? <> <span className="font-mincho text-xs font-normal opacity-70">{copy.kanji}</span></> : null}
            </span>
            <span className="text-xs leading-snug text-muted">{say(copy.sentence)}</span>
          </span>
        </div>
      </div>
    );
  }

  const tiles = (
    <fieldset className="flex min-w-0 flex-col gap-1.5" data-testid="shared-rules-rated">
      <legend className="mb-0.5 text-sm text-ink-soft">{say("setup.ratings")}</legend>
      <div className={PICK_PAIR}>
        {RATED_TILES.map((tile) => (
          <label
            key={tile.word}
            className={`${PICK_CARD} cursor-pointer gap-2.5 p-2 pr-8`}
            data-testid="set-up-rated"
            data-rated={tile.word}
            data-chosen={tile.rated === value ? "true" : "false"}
          >
            <input
              type="radio"
              name="set-up-rated"
              value={tile.word}
              checked={tile.rated === value}
              disabled={disabled}
              onChange={() => onChange(tile.rated)}
              className="peer sr-only"
            />
            {tile.rated ? <MovesIcon size="regular" /> : <LevelIcon size="regular" />}
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-sm font-medium">{say(tile.phrase)}</span>
              <span className="text-xs leading-snug text-muted">{say(tile.means)}</span>
            </span>
            <PickMark className="absolute top-1.5 right-1.5 size-5" />
          </label>
        ))}
      </div>
    </fieldset>
  );

  /*
   * Rated or friendly is one word once it is chosen, and a settled choice folds
   * down to what it is — `SetUpFold`. The summary carries the same picture and
   * the same word as the chosen tile, so the row and the tile agree.
   */
  const chosen = RATED_TILES.find((tile) => tile.rated === value) ?? RATED_TILES[0];
  return (
    <SetUpFold
      title={say("setup.ratings")}
      kanji={SET_UP_KANJI.ratings}
      testId="set-up-rated-fold"
      summary={
        <>
          {chosen.rated ? <MovesIcon size="small" /> : <LevelIcon size="small" />}
          <span>{say(chosen.phrase)}</span>
        </>
      }
    >
      {tiles}
    </SetUpFold>
  );
}

/*
 * The two tiles' pictures, at one of the site's three picture sizes like every
 * other picture on the set-up page. They were 44px squares beside 70px board
 * blocks; the glyph inside is set to half the square, as it was.
 */

/** A rating that moves: one arrow up, one down. */
function MovesIcon({ size }: { size: PictureSize }) {
  return (
    <span aria-hidden="true" className={PICK_ICON} style={pictureBox(size)} data-testid="rated-icon" data-picture={size}>
      <svg viewBox="0 0 24 24" className="size-1/2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 19V5M4 9l4-4 4 4M16 5v14M12 15l4 4 4-4" />
      </svg>
    </span>
  );
}

/** A rating that stays where it is: level. */
function LevelIcon({ size }: { size: PictureSize }) {
  return (
    <span aria-hidden="true" className={PICK_ICON} style={pictureBox(size)} data-testid="rated-icon" data-picture={size}>
      <svg viewBox="0 0 24 24" className="size-1/2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M5 10h14M5 14h14" />
      </svg>
    </span>
  );
}
