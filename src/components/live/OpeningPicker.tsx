"use client";
import { useLocale, usePageTranslations } from "@/components/i18n/LocaleProvider";
import { Paired } from "@/components/i18n/Paired";
import { openingCopy } from "@/lib/gomoku/openingCopy";
import type { OpeningRule } from "@/lib/gomoku/gomoku.types";

import { OpeningMark } from "./OpeningMark";
import { SetUpFold } from "./SetUpFold";
import { SET_UP_KANJI } from "./live.constants";
import { PickMark } from "./PickMark";
import { PICK_CARD, PICK_TILES } from "./picker.constants";
import type { OpeningPickerProps } from "./picker.types";
import { openingsOffered } from "./rulesDraft";

/**
 * The opening, as tiles rather than a dropdown — the same ask the owner made of the
 * game and the board: "UGLY dropdown… much better than a dropdown."
 *
 * Each tile is the rule drawn small (`OpeningMark`), its name and the one line
 * `OPENING_DISPLAY` already carries for it. Same mechanism as the board blocks:
 * a real radio inside the label, so the arrows move along the row, the chosen
 * one is announced, and the ring and the tick read the input's own state.
 *
 * THE OPENINGS OFFERED ARE THE ONES THIS GAME ALLOWS. The select offered the
 * three a shared game can use at every game, so Halma offered Pro — and the
 * creation route quietly played Free instead (`normaliseSettings`). That was a
 * control whose answer is thrown away. `openingsOffered` asks the variant, and
 * `applyRulesChange` holds the draft to the same answer.
 *
 * A GAME WITH ONE OPENING STATES IT, the way a one-board game states its board:
 * the same picture and words, no radio, no tick, no pointer. Most of the
 * catalogue is in that case, and "Free" is still a fact worth reading about
 * the game somebody is about to play.
 */
export function OpeningPicker({ value, variant, size, onChange, disabled = false }: OpeningPickerProps) {
  const speaker = usePageTranslations();
  const say = speaker;
  const offered = openingsOffered(variant);
  const only = offered.length === 1;

  /*
   * ONE OPENING IS A CHOSEN OPENING, drawn as one. A game with a single
   * opening — Reversi, Halma — was shown as a plain card with no radio and no
   * check, a fact rather than a picker of one. That is the sole-board fault
   * the owner reported on Checkers ("if there is only one board, it should be
   * checked... like boards with > 1 game type") wearing an opening: beside a
   * game whose chosen opening carries the check, the lone card read as
   * unchosen. So a sole opening is the same tile as a chosen opening among
   * three — the chosen style, the check, a radio group of one that is checked
   * and announced as such — and `data-only` still says which case it is.
   */
  const tiles = (
    <fieldset className="flex min-w-0 flex-col gap-1.5" data-testid="shared-rules-opening">
      <legend className="mb-0.5 text-sm text-ink-soft">{say("setup.opening")}</legend>
      {
        <div className={PICK_TILES}>
          {offered.map((opening) => (
            <label
              key={opening}
              className={`${PICK_CARD} cursor-pointer gap-2.5 p-2 pr-8`}
              data-testid="set-up-opening"
              data-opening={opening}
              data-chosen={opening === value ? "true" : "false"}
              data-only={only ? "true" : "false"}
            >
              <input
                type="radio"
                name="set-up-opening"
                value={opening}
                checked={opening === value}
                disabled={disabled}
                onChange={() => onChange(opening)}
                className="peer sr-only"
              />
              <OpeningMark opening={opening} side={size} size="regular" />
              <OpeningWords opening={opening} />
              <PickMark className="absolute top-1.5 right-1.5 size-5" />
            </label>
          ))}
        </div>
      }
    </fieldset>
  );

  /*
   * A GAME WITH ONE OPENING HAS NOTHING TO FOLD. The tile is the fact itself
   * and there is no second answer behind it, so a Change that opened onto one
   * choice would be a control that cannot change anything.
   */
  if (only) return tiles;

  /*
   * Otherwise the chosen opening is a settled choice, and a settled choice is
   * folded down to what it is — see `SetUpFold`. The summary is the same
   * picture and the same name as the tile, so the closed row and the open one
   * say the same thing about the same rule.
   */
  const chosen = offered.find((opening) => opening === value) ?? null;
  /*
   * AND A VALUE THAT IS NOT ONE OF THE OFFERED RULES IS NOT AN ANSWER. It can
   * happen while a draft is between games — the opening this game does not have
   * yet, the one the next one will — and a fold would print it as chosen. An
   * unsettled choice stays open, which is this fold's own rule.
   */
  if (chosen === null) return tiles;
  const copy = openingCopy(chosen, speaker.locale);
  return (
    <SetUpFold
      title={say("setup.opening")}
      kanji={SET_UP_KANJI.opening}
      testId="set-up-opening-fold"
      summary={
        <>
          <OpeningMark opening={chosen} side={size} size="small" />
          <Paired en={copy.label} kanji={copy.kanji} kanjiClassName="text-xs font-normal opacity-70" />
        </>
      }
    >
      {tiles}
    </SetUpFold>
  );
}

/** The name and what it means, which is also what the radio is named by. */
function OpeningWords({ opening }: { opening: OpeningRule }) {
  const locale = useLocale();
  const copy = openingCopy(opening, locale);
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="text-sm font-medium">
        <Paired en={copy.label} kanji={copy.kanji} kanjiClassName="text-xs font-normal opacity-70" />
      </span>
      <span className="text-xs leading-snug text-muted">{copy.tagline}</span>
    </span>
  );
}
