import type { Say } from "@/lib/i18n/messages.types";
import type { PhraseKey } from "../i18n/i18n.constants";

import type { MosaicPick, MosaicShape } from "./mosaic.constants";

/**
 * A mosaic's words in the reader's language: the dialog's, the picture's own
 * title-bar note and the two shapes. `MOSAIC_COPY` is the same in English for the
 * places with no speaker.
 */
export function mosaicWords(say: Say) {
  return {
    heading: say("mosaic.heading"),
    openLabel: say("mosaic.openLabel"),
    blurb: say("mosaic.blurb"),
    make: say("mosaic.make"),
    making: say("mosaic.making"),
    download: say("mosaic.download"),
    fullScreen: say("mosaic.fullScreen"),
    again: say("mosaic.again"),
    failed: say("mosaic.failed"),
    shapeLabel: say("mosaic.shapeLabel"),
    close: say("mosaic.close"),
    pickLegend: (count: number, tiles: number) => say("mosaic.pickLegend", { count: String(count), tiles: String(tiles) }),
    picks: {
      opening: say("mosaic.pickOpening"),
      spread: say("mosaic.pickSpread"),
      ending: say("mosaic.pickEnding"),
    } satisfies Record<Exclude<MosaicPick, "every">, string>,
    shownOf: (shown: number, total: number) => say("mosaic.shownOf", { shown: String(shown), total: String(total) }),
  };
}

const SHAPE_PHRASES: Record<MosaicShape, { label: PhraseKey; note: PhraseKey }> = {
  landscape: { label: "mosaic.landscape", note: "mosaic.landscapeNote" },
  portrait: { label: "mosaic.portrait", note: "mosaic.portraitNote" },
};

/** A shape's name and what it is for, in the reader's language. */
export function shapeWords(say: Say, shape: MosaicShape): { label: string; note: string } {
  const phrases = SHAPE_PHRASES[shape];
  return { label: say(phrases.label), note: say(phrases.note) };
}
