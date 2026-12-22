import type { Locale } from "./i18n.types";

export const COPY_LOCALES = ["en", "ja", "zh-Hans", "zh-Hant", "de", "fr", "es", "ko"] as const satisfies readonly Locale[];
export type CopyLocale = typeof COPY_LOCALES[number];
export type TextLocale = Exclude<CopyLocale, "en">;
export type DraftLocale = Exclude<TextLocale, "ja">;

/** Worded, tested and kept up like the rest, but not offered to a reader yet. Taking a language out of this list offers it. */
export const WAITING_LOCALES: readonly Locale[] = ["zh-Hans", "zh-Hant", "de", "fr", "es", "ko"];

export function copyLocale(locale: Locale): CopyLocale {
  return locale;
}
