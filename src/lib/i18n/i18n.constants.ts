import type { Locale, LocaleSpec } from "./i18n.types";
import { PHRASES_SITE } from "./phrases.site.constants";
import { PHRASES_PRIVACY } from "./phrases.privacy.constants";
import { PHRASES_TERMS } from "./phrases.terms.constants";
import { PHRASES_MAIL } from "./phrases.mail.constants";
import { PHRASES_INSTALL } from "./phrases.install.constants";
import { PHRASES_COUNTRIES } from "./phrases.countries.constants";
import { PHRASES_LEARN } from "./phrases.learn.constants";
import { PHRASES_ABOUT } from "./phrases.about.constants";
import { PHRASES_MINE } from "./phrases.mine.constants";
import { PHRASES_PLAYERS } from "./phrases.players.constants";
import { PHRASES_PAGES } from "./phrases.pages.constants";
import { PHRASES_HOME } from "./phrases.home.constants";
import { PHRASES_AUTH } from "./phrases.auth.constants";
import { PHRASES_MESSAGES } from "./phrases.messages.constants";
import { PHRASES_INBOX } from "./phrases.inbox.constants";
import { PHRASES_REPORTS } from "./phrases.reports.constants";
import { PHRASES_CHROME } from "./phrases.chrome.constants";
import { PHRASES_FILTER } from "./phrases.filter.constants";
import { PHRASES_RULES } from "./phrases.rules.constants";
import { PHRASES_SETUP } from "./phrases.setup.constants";
import { PHRASES_XP } from "./phrases.xp.constants";
import { PHRASES_RECORD } from "./phrases.record.constants";
import { PHRASES_RIVALRY } from "./phrases.rivalry.constants";
import { PHRASES_CATALOGUE } from "./phrases.catalogue.constants";
import { PHRASES_FEED } from "./phrases.feed.constants";
import { PHRASES_COUNT } from "./phrases.count.constants";
import { PHRASES_POINTS } from "./phrases.points.constants";
import { PHRASES_RULESPAGE } from "./phrases.rulespage.constants";
import { PHRASES_PIECES } from "./phrases.pieces.constants";
import { PHRASES_GAMEPAGES } from "./phrases.gamepages.constants";
import { PHRASES_ENDING } from "./phrases.ending.constants";
import { PHRASES_BOARDLOOK } from "./phrases.boardlook.constants";
import { PHRASES_WINCOVER } from "./phrases.wincover.constants";
import { PHRASES_GAMESCREEN } from "./phrases.gamescreen.constants";
import { PHRASES_GAME } from "./phrases.game.constants";
import { PHRASES_SUMMARY } from "./phrases.summary.constants";
import { PHRASES_LIVE } from "./phrases.live.constants";
import { PHRASES_READMOVES } from "./phrases.readmoves.constants";
import { PHRASES_RESULT } from "./phrases.result.constants";
import { PHRASES_MOSAIC } from "./phrases.mosaic.constants";
import { PHRASES_REPLAY } from "./phrases.replay.constants";
import { PHRASES_PLAYED } from "./phrases.played.constants";
import { PHRASES_HANDICAPOFFER } from "./phrases.handicapoffer.constants";
import { PHRASES_HEADSTART } from "./phrases.headstart.constants";
import { PHRASES_ADVANTAGE } from "./phrases.advantage.constants";
import { PHRASES_GOMOKU } from "./phrases.gomoku.constants";
import { PHRASES_RATING } from "./phrases.rating.constants";
import { PHRASES_CLOCK } from "./phrases.clock.constants";
import { PHRASES_PCARD } from "./phrases.pcard.constants";
import { PHRASES_PKUMI } from "./phrases.pkumi.constants";
import { PHRASES_PMAZE } from "./phrases.pmaze.constants";
import { PHRASES_PGRID } from "./phrases.pgrid.constants";
import { PHRASES_PWORD } from "./phrases.pword.constants";
import { PHRASES_PSET } from "./phrases.pset.constants";
import { PHRASES_PUZZLE } from "./phrases.puzzle.constants";
import { PHRASES_CUBEMETHOD } from "./phrases.cubemethod.constants";
import { PHRASES_HOUSEKI } from "./phrases.houseki.constants";
import { PHRASES_PARTY } from "./phrases.party.constants";
import { PHRASES_CASUAL } from "./phrases.casual.constants";
import { PHRASES_CTABLE } from "./phrases.ctable.constants";
import { PHRASES_ERR } from "./phrases.err.constants";
import { PHRASES_CHK } from "./phrases.chk.constants";

/** Picker order, document language and regional formatting conventions. */
export const LOCALES: Record<Locale, LocaleSpec> = {
  en: { tag: "en", formatTag: "en", endonym: "English", english: "English", script: "latin", kanjiReadsAsOwn: false },
  ja: { tag: "ja", formatTag: "ja", endonym: "日本語", english: "Japanese", script: "han", kanjiReadsAsOwn: true },
  "zh-Hans": { tag: "zh-Hans", formatTag: "zh-CN", endonym: "简体中文", english: "Chinese (Simplified)", script: "han", kanjiReadsAsOwn: false },
  "zh-Hant": { tag: "zh-Hant", formatTag: "zh-TW", endonym: "繁體中文", english: "Chinese (Traditional)", script: "han", kanjiReadsAsOwn: false },
  de: { tag: "de", formatTag: "de-DE", endonym: "Deutsch", english: "German", script: "latin", kanjiReadsAsOwn: false },
  fr: { tag: "fr", formatTag: "fr-CA", endonym: "Français", english: "French", script: "latin", kanjiReadsAsOwn: false },
  es: { tag: "es", formatTag: "es-ES", endonym: "Español", english: "Spanish", script: "latin", kanjiReadsAsOwn: false },
  ko: { tag: "ko", formatTag: "ko-KR", endonym: "한국어", english: "Korean", script: "hangul", kanjiReadsAsOwn: false },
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
 * How a language is asked for, and how it is remembered.
 *
 * A plain word in the query, the way the players page's filter is asked for,
 * and remembered in a cookie by the proxy on the way past — because a Server
 * Component can read a cookie while it renders and cannot set one. See
 * `proxy.ts`, which already does exactly this for the directory filter.
 *
 * The query is deliberately *not* where a page reads the answer from: it is
 * only how a choice is made. Reading it would make the address and the
 * remembered answer two sources for one fact.
 */
export const LANG_PARAM = "lang";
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
 * grades. `proxy.ts` sets it beside the other one, on the redirect it was
 * already returning: it reads no database, learns nothing about who is
 * asking, and decides nothing it did not decide before. `currentLocale` is
 * the only thing that reads it — once to answer in the language just picked,
 * and once to write that choice onto the account it belongs to.
 *
 * SHORT ON PURPOSE. It has one job on the very next request, and a marker
 * that outlived its click would quietly become a second standing preference,
 * which is the thing it exists to prevent. A minute covers the redirect and
 * the page after it with room to spare. A marker still in the jar after that
 * has been acted on already and acting on it again writes nothing — see
 * `sameStored`.
 */
export const LANG_CHOSEN_COOKIE = "lang-chosen";
export const LANG_CHOSEN_FOR_SECONDS = 60;

/**
 * Each area of the catalogue by the name of its file, `phrases.<area>.constants.ts`.
 * `phrases.coverage.test.ts` reads it to prove that no key is said twice and
 * that none was lost in the join.
 */
export const PHRASE_AREAS = {
  site: PHRASES_SITE,
  privacy: PHRASES_PRIVACY,
  terms: PHRASES_TERMS,
  mail: PHRASES_MAIL,
  install: PHRASES_INSTALL,
  countries: PHRASES_COUNTRIES,
  learn: PHRASES_LEARN,
  about: PHRASES_ABOUT,
  mine: PHRASES_MINE,
  players: PHRASES_PLAYERS,
  pages: PHRASES_PAGES,
  home: PHRASES_HOME,
  auth: PHRASES_AUTH,
  messages: PHRASES_MESSAGES,
  inbox: PHRASES_INBOX,
  reports: PHRASES_REPORTS,
  chrome: PHRASES_CHROME,
  filter: PHRASES_FILTER,
  rules: PHRASES_RULES,
  setup: PHRASES_SETUP,
  xp: PHRASES_XP,
  record: PHRASES_RECORD,
  rivalry: PHRASES_RIVALRY,
  catalogue: PHRASES_CATALOGUE,
  feed: PHRASES_FEED,
  count: PHRASES_COUNT,
  points: PHRASES_POINTS,
  rulespage: PHRASES_RULESPAGE,
  pieces: PHRASES_PIECES,
  gamepages: PHRASES_GAMEPAGES,
  ending: PHRASES_ENDING,
  boardlook: PHRASES_BOARDLOOK,
  wincover: PHRASES_WINCOVER,
  gamescreen: PHRASES_GAMESCREEN,
  game: PHRASES_GAME,
  summary: PHRASES_SUMMARY,
  live: PHRASES_LIVE,
  readmoves: PHRASES_READMOVES,
  result: PHRASES_RESULT,
  mosaic: PHRASES_MOSAIC,
  replay: PHRASES_REPLAY,
  played: PHRASES_PLAYED,
  handicapoffer: PHRASES_HANDICAPOFFER,
  headstart: PHRASES_HEADSTART,
  advantage: PHRASES_ADVANTAGE,
  gomoku: PHRASES_GOMOKU,
  clock: PHRASES_CLOCK,
  cubemethod: PHRASES_CUBEMETHOD,
  rating: PHRASES_RATING,
  puzzle: PHRASES_PUZZLE,
  houseki: PHRASES_HOUSEKI,
  pset: PHRASES_PSET,
  pword: PHRASES_PWORD,
  pgrid: PHRASES_PGRID,
  pmaze: PHRASES_PMAZE,
  pkumi: PHRASES_PKUMI,
  pcard: PHRASES_PCARD,
  party: PHRASES_PARTY,
  ctable: PHRASES_CTABLE,
  casual: PHRASES_CASUAL,
  err: PHRASES_ERR,
  chk: PHRASES_CHK,
} as const;

/**
 * Every phrase the site can say in more than one language, in the language it
 * was written in.
 *
 * This is the source of truth for the key list, not just for the English: a
 * dictionary is `Record<PhraseKey, string>`, so TypeScript refuses a locale
 * that has not answered every one of these — the same way `VARIANT_SPECS`
 * refuses a game with no copy.
 *
 * What is NOT here, and why. Two kinds of English are deliberately left
 * alone. The brand — "Itsutsu 五つ" — is a name, not a phrase. And the
 * display copy attached to domain values (`RULE_VARIANT_DISPLAY`,
 * `STONE_DISPLAY`, the backlog's labels) stays in its own constants module
 * beside the thing it describes; when those are translated, each gains a
 * per-locale sibling table there, rather than forty games' worth of prose
 * being dragged into this one file.
 *
 * `{placeholders}` are filled by `fill` in `i18n.ts`. Every translation has
 * to use the same set — `i18n.coverage.test.ts` fails the build otherwise,
 * because a dropped placeholder is a sentence with a hole in it that nothing
 * else would report.
 *
 * It is the join of the areas in `PHRASE_AREAS`, one `phrases.<area>.constants.ts`
 * each, split by the first word of a key. A new key goes in its area's file;
 * a new area is a new file and one line here, in both lists.
 */
export const PHRASES = {
  ...PHRASES_SITE,
  ...PHRASES_PRIVACY,
  ...PHRASES_TERMS,
  ...PHRASES_MAIL,
  ...PHRASES_INSTALL,
  ...PHRASES_COUNTRIES,
  ...PHRASES_LEARN,
  ...PHRASES_ABOUT,
  ...PHRASES_MINE,
  ...PHRASES_PLAYERS,
  ...PHRASES_PAGES,
  ...PHRASES_HOME,
  ...PHRASES_AUTH,
  ...PHRASES_MESSAGES,
  ...PHRASES_INBOX,
  ...PHRASES_REPORTS,
  ...PHRASES_CHROME,
  ...PHRASES_FILTER,
  ...PHRASES_RULES,
  ...PHRASES_SETUP,
  ...PHRASES_XP,
  ...PHRASES_RECORD,
  ...PHRASES_RIVALRY,
  ...PHRASES_CATALOGUE,
  ...PHRASES_FEED,
  ...PHRASES_COUNT,
  ...PHRASES_POINTS,
  ...PHRASES_RULESPAGE,
  ...PHRASES_PIECES,
  ...PHRASES_GAMEPAGES,
  ...PHRASES_ENDING,
  ...PHRASES_BOARDLOOK,
  ...PHRASES_WINCOVER,
  ...PHRASES_GAMESCREEN,
  ...PHRASES_GAME,
  ...PHRASES_SUMMARY,
  ...PHRASES_LIVE,
  ...PHRASES_READMOVES,
  ...PHRASES_RESULT,
  ...PHRASES_MOSAIC,
  ...PHRASES_REPLAY,
  ...PHRASES_PLAYED,
  ...PHRASES_HANDICAPOFFER,
  ...PHRASES_HEADSTART,
  ...PHRASES_ADVANTAGE,
  ...PHRASES_GOMOKU,
  ...PHRASES_CLOCK,
  ...PHRASES_CUBEMETHOD,
  ...PHRASES_RATING,
  ...PHRASES_PUZZLE,
  ...PHRASES_HOUSEKI,
  ...PHRASES_PSET,
  ...PHRASES_PWORD,
  ...PHRASES_PGRID,
  ...PHRASES_PMAZE,
  ...PHRASES_PKUMI,
  ...PHRASES_PCARD,
  ...PHRASES_PARTY,
  ...PHRASES_CTABLE,
  ...PHRASES_CASUAL,
  ...PHRASES_ERR,
  ...PHRASES_CHK,
} as const;

/** A phrase the site can say. */
export type PhraseKey = keyof typeof PHRASES;

export const PHRASE_KEYS = Object.keys(PHRASES) as readonly PhraseKey[];
