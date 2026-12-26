import type { Say } from "@/lib/i18n/messages.types";
import { countValues } from "@/lib/i18n/formats";

/** Which of a player's finished games an end-positions mosaic shows. */
export const ENDINGS_OUTCOMES = {
  won: "won",
  lost: "lost",
  all: "all",
} as const;

export type EndingsOutcome = (typeof ENDINGS_OUTCOMES)[keyof typeof ENDINGS_OUTCOMES];

export const ENDINGS_OUTCOME_LIST = [ENDINGS_OUTCOMES.won, ENDINGS_OUTCOMES.lost, ENDINGS_OUTCOMES.all] as const;

/**
 * The most games one ask brings back: the newest, a picture's worth. The same
 * number as the tiles a move mosaic holds, so one ask is never more than one
 * picture — and the read stays one small query however long somebody has
 * played here.
 */
export const ENDINGS_MOST = 120;

/** The words on the panel, in the reader's language. */
export function endingsCopy(say: Say) {
  return {
    heading: say("played.endingsHeading"),
    kanji: say.pairsWithKanji ? "終局絵" : "",
    blurb: say("played.endingsBlurb"),
    gameLabel: say("played.endingsGame"),
    outcomeLabel: say("played.endingsWhich"),
    outcomes: {
      won: say("played.endingsWon"),
      lost: say("played.endingsLost"),
      all: say("played.endingsAll"),
    },
    make: say("played.endingsMake"),
    making: say("played.endingsMaking"),
    download: say("played.endingsDownload"),
    none: say("played.endingsNone"),
    otherSizes: (count: number) => say("played.endingsOtherSizes", { ...countValues(say.locale, count) }),
    failed: say("played.endingsFailed"),
  };
}
