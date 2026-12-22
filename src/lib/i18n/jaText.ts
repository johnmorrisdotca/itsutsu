// A server build registers how to read the Japanese as this is evaluated; a browser's build has an empty module here
// (`turbopack.resolveAlias` in next.config.ts), and `JaLocale` registers instead.
import "@/lib/i18n/jaText.server";

import type { TextLocale } from "./copyLocale";
import type { Dictionary } from "./dictionaries";
import { PHRASES } from "./i18n.constants";
import type { Locale } from "./i18n.types";
import { addJaText, registeredJaText } from "./jaRegistry";
import type { JaText } from "./jaText.types";

export function jaText(locale: TextLocale = "ja"): JaText {
  const text = registeredJaText(locale);
  if (text === null) throw new Error(`The dictionary for ${locale} must be loaded inside JaLocale.`);
  return text;
}

const dictionaries = new WeakMap<JaText, Dictionary>();

/** In a browser, take the words a page arrived with. A server reads the whole dictionary itself and needs none. */
export function takeWords(part: JaText, locale: TextLocale): void {
  if (typeof window === "undefined") return;
  addJaText(part, locale, (text) => {
    const dictionary = dictionaries.get(text);
    if (dictionary) Object.assign(dictionary, text.phrases);
  });
}

export function dictionaryFor(locale: Locale): Dictionary {
  if (locale === "en") return PHRASES;
  const text = jaText(locale);
  let dictionary = dictionaries.get(text);
  if (!dictionary) {
    dictionary = { ...PHRASES, ...text.phrases };
    dictionaries.set(text, dictionary);
  }
  return dictionary;
}
