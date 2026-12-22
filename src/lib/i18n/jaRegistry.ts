import type { TextLocale } from "./copyLocale";
import type { JaText } from "./jaText.types";

const registered = new Map<TextLocale, JaText>();
let loader: ((locale: TextLocale) => JaText) | null = null;

export function registerJaTextLoader(load: (locale: TextLocale) => JaText): void {
  loader = load;
}

export function registerJaText(text: JaText, locale: TextLocale): void {
  registered.set(locale, text);
}

type Fields = Record<string, unknown>;

/** The tables that are always there, so a read of one a page was not sent answers in English rather than throwing. */
function emptyText(): Fields {
  return { phrases: {}, labels: {}, variants: {}, openings: {}, handicaps: {}, secondStone: {}, bots: {}, families: {}, alsoListed: {}, outlooks: {}, origins: {}, awards: {}, importedVolumes: {}, levels: [], attribution: [], puzzles: { copy: {}, tables: {} }, party: { copy: {}, tables: {} } };
}

/** Add one level of tables into another, keeping the objects already handed out. */
function fill(into: Fields, more: Fields): void {
  for (const [name, value] of Object.entries(more)) {
    if (value === undefined) continue;
    const held = into[name];
    if (Array.isArray(held)) {
      if (held.length === 0) held.push(...(value as unknown[]));
    } else if (held !== null && typeof held === "object") fill(held as Fields, value as Fields);
    else into[name] = value;
  }
}

/**
 * The words a page arrived with, added to those already held: the browser's half of `pageWords.ts`. The same object
 * is added to each time, and `heard` is told of the phrases, so a speaker already made reads the new words.
 */
export function addJaText(part: JaText, locale: TextLocale, heard: (text: JaText) => void): void {
  let text = registered.get(locale);
  if (!text) {
    text = emptyText() as unknown as JaText;
    registered.set(locale, text);
  }
  fill(text as unknown as Fields, part as unknown as Fields);
  heard(text);
}

export function registeredJaText(locale: TextLocale): JaText | null {
  const text = registered.get(locale);
  if (text) return text;
  if (!loader) return null;
  const loaded = loader(locale);
  registered.set(locale, loaded);
  return loaded;
}
