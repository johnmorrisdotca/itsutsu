import type { Locale } from "./i18n.types";

export const COPY_LOCALES = ["en", "ja", "zh-Hans", "zh-Hant", "de", "fr", "es", "ko"] as const satisfies readonly Locale[];
export type CopyLocale = typeof COPY_LOCALES[number];
export type TextLocale = Exclude<CopyLocale, "en">;
export type DraftLocale = Exclude<TextLocale, "ja">;

export function copyLocale(locale: Locale): CopyLocale {
  return locale;
}
