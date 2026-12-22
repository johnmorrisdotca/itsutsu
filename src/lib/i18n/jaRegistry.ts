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

export function registeredJaText(locale: TextLocale): JaText | null {
  const text = registered.get(locale);
  if (text) return text;
  if (!loader) return null;
  const loaded = loader(locale);
  registered.set(locale, loaded);
  return loaded;
}
