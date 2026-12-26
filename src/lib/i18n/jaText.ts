// A server build registers how to read the Japanese as this is evaluated; a browser's build has an empty module here
// (`turbopack.resolveAlias` in next.config.ts), and `JaLocale` registers instead.
import "@/lib/i18n/jaText.server";

import type { TextLocale } from "./copyLocale";
import { addJaText, registeredJaText } from "./jaRegistry";
import type { JaText } from "./jaText.types";

export function jaText(locale: TextLocale = "ja"): JaText {
  const text = registeredJaText(locale);
  if (text === null) throw new Error(`The dictionary for ${locale} must be loaded inside JaLocale.`);
  return text;
}

/** In a browser, take only the copy tables the page arrived with. */
export function takeWords(part: JaText, locale: TextLocale): void {
  if (typeof window !== "undefined") addJaText(part, locale);
}
