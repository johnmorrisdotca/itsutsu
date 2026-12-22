import type { Locale } from "../i18n/i18n.types";
import { jaText } from "../i18n/jaText";

import { FATAL_MOVE_DISPLAY, OUTLOOK_DISPLAY, type AdviceTone } from "./analysis.constants";
import type { Outlook } from "./analysis.types";

/**
 * The threat reading's heading and detail in the reader's language. Japanese
 * puts its own `label` and `detail` over the English row and keeps the kanji
 * and the tone; read from here rather than from `OUTLOOK_DISPLAY`, because
 * `analysis.constants.ts` is hashed by the measured ladder's fingerprint
 * (`ladderFingerprint.ts`): a word edited there silences the strength tables
 * until they are measured again, so the Japanese sits beside it and never in it.
 */
export function outlookCopy(outlook: Outlook, locale: Locale): { label: string; kanji: string; tone: AdviceTone; detail: string } {
  const english = OUTLOOK_DISPLAY[outlook];
  if (locale === "en") return english;
  const ja = jaText(locale).outlooks[outlook];
  return { ...english, label: ja.label, detail: ja.detail };
}

/** The losing-move note's heading and detail, in the reader's language. */
export function fatalMoveCopy(locale: Locale): { label: string; kanji: string; detail: string } {
  if (locale === "en") return FATAL_MOVE_DISPLAY;
  const ja = jaText(locale).fatalMove;
  return { ...FATAL_MOVE_DISPLAY, label: ja.label, detail: ja.detail };
}
