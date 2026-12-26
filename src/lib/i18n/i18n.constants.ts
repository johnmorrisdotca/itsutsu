import type { Locale, LocaleSpec } from "./i18n.types";
/** Picker order, document language and regional formatting conventions. */
export const LOCALES: Record<Locale, LocaleSpec> = {
  en: { tag: "en", formatTag: "en", endonym: "English", english: "English", script: "latin", kanjiReadsAsOwn: false, offer: "Read this page in English" },
  ja: { tag: "ja", formatTag: "ja", endonym: "日本語", english: "Japanese", script: "han", kanjiReadsAsOwn: true, offer: "このページを日本語で読む" },
  "zh-Hans": { tag: "zh-Hans", formatTag: "zh-CN", endonym: "简体中文", english: "Chinese (Simplified)", script: "han", kanjiReadsAsOwn: false, offer: "用简体中文阅读本页" },
  "zh-Hant": { tag: "zh-Hant", formatTag: "zh-TW", endonym: "繁體中文", english: "Chinese (Traditional)", script: "han", kanjiReadsAsOwn: false, offer: "用繁體中文閱讀本頁" },
  de: { tag: "de", formatTag: "de-DE", endonym: "Deutsch", english: "German", script: "latin", kanjiReadsAsOwn: false, offer: "Diese Seite auf Deutsch lesen" },
  fr: { tag: "fr", formatTag: "fr-CA", endonym: "Français", english: "French", script: "latin", kanjiReadsAsOwn: false, offer: "Lire cette page en français" },
  es: { tag: "es", formatTag: "es-ES", endonym: "Español", english: "Spanish", script: "latin", kanjiReadsAsOwn: false, offer: "Leer esta página en español" },
  ko: { tag: "ko", formatTag: "ko-KR", endonym: "한국어", english: "Korean", script: "hangul", kanjiReadsAsOwn: false, offer: "이 페이지를 한국어로 읽기" },
};

export const LOCALE_LIST = Object.keys(LOCALES) as readonly Locale[];

/**
 * The language the site is written in, and the one every phrase falls back to.
 *
 * It is not a preference and never stands in for one: "nobody has said" is
 * `null` everywhere it can be, and only becomes English at the last step,
 * where something has to be rendered.
 */
export const DEFAULT_LOCALE: Locale = "en";

/**
 * The cookie a language chosen by hand is remembered in, for the pages with one
 * address (`rememberLanguage`). An open page's language is its address, and no
 * cookie changes it (`addresses.ts`).
 */
export const LANG_COOKIE = "lang";

/** A year: a language is not a thing anybody wants to keep re-choosing. */
export const LANG_REMEMBER_FOR_SECONDS = 60 * 60 * 24 * 365;

/**
 * The cookie that says a language was JUST CHOSEN, in this browser, by
 * whoever is sitting at it — and says nothing else at all.
 *
 * It exists because a member's language now lives on their account, which
 * means the account has to be able to lose the argument exactly once: on the
 * request where they are changing their mind. `LANG_COOKIE` cannot say that.
 * It reads the same a second after the click and a year after it, so it means
 * both "I chose this just now" and "I was told this last winter" — and a
 * reader that cannot tell those apart has to pick which mistake to make.
 * Either it lets the stored account language overrule a fresh click, which is
 * the 0.126.0 bug ("Can't change back to ENG from JP") arriving by a new
 * road; or it writes the cookie back over the account whenever the two
 * differ, and then two devices take the language off each other for ever,
 * because a stale cookie and a fresh one are the same string.
 *
 * So this is a second cookie with one meaning, which is the rule this
 * repository already states for `flipped: false` and for the board's nullable
 * grades. `chooseLanguage` sets it beside the other one. `currentLocale.ts` is
 * what reads it — once to answer in the language just picked,
 * and once to write that choice onto the account it belongs to.
 *
 * SHORT ON PURPOSE. It has one job on the very next request, and a marker
 * that outlived its click would quietly become a second standing preference,
 * which is the thing it exists to prevent. A minute covers the choice and
 * the page after it with room to spare. A marker still in the jar after that
 * has been acted on already and acting on it again writes nothing — see
 * `sameStored`.
 */
export const LANG_CHOSEN_COOKIE = "lang-chosen";
export const LANG_CHOSEN_FOR_SECONDS = 60;

export type { PhraseKey } from "./messages.types";
