import { calendarDay, calendarMonth } from "@/lib/ui/when";

import type { DateStyle } from "./format.constants";
import { joinedIn, listIn, listPiecesIn, numberIn, sentenceIn, sentencesIn, wordsIn } from "./format";
import { LOCALES } from "./i18n.constants";
import type { Locale, Paired } from "./i18n.types";
import { jaText } from "./jaText";
import type { Say, Translator } from "./messages.types";

/** The site's date, number and heading conventions apply to game data as well as to messages. */
export function formatsFor(locale: Locale) {
  const spec = LOCALES[locale];
  const pairsWithKanji = spec.script !== "han";
  const pair = (text: string, kanji: string): Paired => ({ text, kanji: pairsWithKanji && kanji !== "" ? kanji : null });

  return {
    locale,
    tag: spec.tag,
    formatTag: spec.formatTag,
    spacesBetweenWords: pairsWithKanji,
    pairsWithKanji,
    pair,
    pairName(english: string, kanji: string): Paired {
      if (spec.kanjiReadsAsOwn && kanji !== "") return { text: kanji, kanji: null };
      const label = locale === "en" ? english : jaText(locale).labels?.[english] ?? english;
      return pair(label, kanji);
    },
    number: (value: number) => numberIn(locale, value),
    words: (count: number) => wordsIn(locale, count),
    list: (items: readonly string[]) => listIn(locale, items),
    listPieces: <T>(items: readonly T[]) => listPiecesIn(locale, items),
    joined: (items: readonly string[]) => joinedIn(locale, items),
    sentences: (parts: readonly string[]) => sentencesIn(locale, parts),
    sentence: (text: string) => sentenceIn(locale, text),
    day: (day: string, style: DateStyle) => calendarDay(locale, day, style),
    month: (month: string) => calendarMonth(locale, month),
  };
}

/** Keep the reader's number marks while ICU selects the wording from the numeric quantity. */
export function countValues(locale: Locale, quantity: number) {
  return { quantity, count: numberIn(locale, quantity) };
}

/** The translator itself is next-intl's. The page's data formatters travel with it to shared helpers. */
export function withFormats(t: Translator, locale: Locale): Say {
  return Object.assign(t, formatsFor(locale));
}
