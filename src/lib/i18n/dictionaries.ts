import { COPY_LOCALES, WAITING_LOCALES } from "./copyLocale";
import { LOCALES, LOCALE_LIST, type PhraseKey } from "./i18n.constants";
import type { LanguageOption, Locale } from "./i18n.types";

/** Every phrase, answered. Partial dictionaries are refused by the type. */
export type Dictionary = Record<PhraseKey, string>;

/** The picker reads the locale registry without loading the dictionaries. */
export const OFFERED_LOCALES: readonly Locale[] = LOCALE_LIST.filter((locale) =>
  (COPY_LOCALES as readonly Locale[]).includes(locale) && !WAITING_LOCALES.includes(locale),
);

export function speaks(locale: Locale): boolean {
  return OFFERED_LOCALES.includes(locale);
}

/** The offered languages, as much of each as a picker needs to draw it. */
export function languageOptions(): readonly LanguageOption[] {
  return OFFERED_LOCALES.map((locale) => {
    const spec = LOCALES[locale];
    return { locale, tag: spec.tag, endonym: spec.endonym, english: spec.english };
  });
}
