import type { Locale } from "./i18n.types";

/**
 * THE WORDS AND MARKS A LANGUAGE WRITES DATES, NUMBERS AND LISTS WITH.
 *
 * One table per language, read by `format.ts` and `ui/when.ts`, and nothing
 * else in the site names a month, a weekday, a thousands mark or the word that
 * joins a list. A page that wants any of them asks the `Speaker` (`day`,
 * `month`, `number`, `list`, `count`), which hands the table its locale.
 *
 * WHY A TABLE AND NOT `Intl`. A page is drawn twice, once by the server and once
 * by the browser checking the server's markup, and the two drawings have to be
 * the same text. Node and Chromium carry their own copies of the locale data and
 * do not promise to spell a date alike, so `toLocaleDateString("ja")` can differ
 * between them (AGENTS.md: "`Intl` in render is a bug"). Words written down here
 * cannot drift. It is the same reason `when.ts` builds its UTC digits by hand.
 *
 * A language the site offers has a row here, and `format.test.ts` fails when an
 * offered language has none. A language with no row reads the English one, the
 * way an unanswered phrase reads English.
 */

/**
 * The shapes a calendar day is written in.
 *
 * - `long`: the day with the month spelled out where the language does ("6 October 2026").
 * - `short`: the same, with the month cut short where the language does ("6 Oct 2026").
 * - `shortNoYear`: for a heading that already carries the year ("6 Oct").
 * - `weekday`: the weekday first ("Tue 6 Oct 2026").
 * - `weekdayNoYear`: ("Tue 6 Oct").
 * - `month`: a month with its year ("October 2026").
 */
export type DateStyle = "long" | "short" | "shortNoYear" | "weekday" | "weekdayNoYear" | "month";

export type FormatSpec = {
  /** January first. */
  months: readonly string[];
  monthsShort: readonly string[];
  /** Sunday first, as `Date.getUTCDay` counts. */
  weekdays: readonly string[];
  weekdaysShort: readonly string[];
  /**
   * How each style is written, with these slots: `{y}` the year, `{mn}` the
   * month as a number, `{m}` its name, `{ms}` its short name, `{d}` the day of
   * the month, `{w}` the weekday's name and `{ws}` its short name.
   */
  dates: Record<DateStyle, string>;
  /** Between each three digits of a whole number. */
  group: string;
  /** Between a whole number and its decimals. */
  decimal: string;
  /**
   * Whether the language has a singular. English says "1 game" and "2 games";
   * Japanese says "1局" and "2局", with the same noun and a counter after the
   * digits, so it has one form for every count.
   */
  hasSingular: boolean;
  /** What joins a list: two items, the gaps before the last, and the gap before the last of three or more. */
  list: { pair: string; between: string; last: string };
  /** What goes between two sentences: a space where words are spaced, nothing where they are not. */
  sentenceGap: string;
  /** What ends a sentence: a full stop where one is written, the Japanese one where that is. */
  sentenceEnd: string;
  /**
   * Whole numbers said in words ("sixty-four"), for the sentences that spell a
   * small count out. Null for a language that writes the digits there.
   */
  numberWords: NumberWords | null;
};

/** The words for a count under two hundred, composed the English way. */
export type NumberWords = {
  /** Nought to nineteen; nought is what a sentence calls "no games". */
  small: readonly string[];
  /** Twenty to ninety, indexed by tens (the first two are empty). */
  tens: readonly string[];
  /** A hundred, and what joins it to the rest. */
  hundred: string;
  hundredAnd: string;
  /** Between the tens and the unit ("sixty-four"). */
  hyphen: string;
};

const EN: FormatSpec = {
  months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  weekdaysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  dates: {
    long: "{d} {m} {y}",
    short: "{d} {ms} {y}",
    shortNoYear: "{d} {ms}",
    weekday: "{ws} {d} {ms} {y}",
    weekdayNoYear: "{ws} {d} {ms}",
    month: "{m} {y}",
  },
  group: ",",
  decimal: ".",
  hasSingular: true,
  list: { pair: " and ", between: ", ", last: " and " },
  sentenceGap: " ",
  sentenceEnd: ".",
  numberWords: {
    small: [
      "no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
      "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
    ],
    tens: ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"],
    hundred: "hundred",
    hundredAnd: "hundred and ",
    hyphen: "-",
  },
};

const JA: FormatSpec = {
  months: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
  monthsShort: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
  weekdays: ["日曜日", "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"],
  weekdaysShort: ["日", "月", "火", "水", "木", "金", "土"],
  dates: {
    long: "{y}年{mn}月{d}日",
    short: "{y}年{mn}月{d}日",
    shortNoYear: "{mn}月{d}日",
    weekday: "{y}年{mn}月{d}日（{ws}）",
    weekdayNoYear: "{mn}月{d}日（{ws}）",
    month: "{y}年{mn}月",
  },
  group: ",",
  decimal: ".",
  hasSingular: false,
  list: { pair: "と", between: "、", last: "、" },
  sentenceGap: "",
  sentenceEnd: "。",
  numberWords: null,
};

/** Every language the site writes dates, numbers and lists for. */
export const FORMATS: Record<Locale, FormatSpec> = {
  en: EN,
  ja: JA,
  "zh-Hans": {
    months: ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"],
    monthsShort: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
    weekdays: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"],
    weekdaysShort: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
    dates: { long: "{y}年{mn}月{d}日", short: "{y}年{mn}月{d}日", shortNoYear: "{mn}月{d}日", weekday: "{y}年{mn}月{d}日{ws}", weekdayNoYear: "{mn}月{d}日{ws}", month: "{y}年{mn}月" },
    group: ",",
    decimal: ".",
    hasSingular: false,
    list: { pair: "、", between: "、", last: "、" },
    sentenceGap: "",
    sentenceEnd: "。",
    numberWords: null,
  },
  "zh-Hant": {
    months: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
    monthsShort: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
    weekdays: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"],
    weekdaysShort: ["週日", "週一", "週二", "週三", "週四", "週五", "週六"],
    dates: { long: "{y}年{mn}月{d}日", short: "{y}年{mn}月{d}日", shortNoYear: "{mn}月{d}日", weekday: "{y}年{mn}月{d}日{ws}", weekdayNoYear: "{mn}月{d}日{ws}", month: "{y}年{mn}月" },
    group: ",",
    decimal: ".",
    hasSingular: false,
    list: { pair: "、", between: "、", last: "、" },
    sentenceGap: "",
    sentenceEnd: "。",
    numberWords: null,
  },
  de: {
    months: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
    monthsShort: ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."],
    weekdays: ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"],
    weekdaysShort: ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."],
    dates: { long: "{d}. {m} {y}", short: "{d}. {ms} {y}", shortNoYear: "{d}. {ms}", weekday: "{ws}, {d}. {ms} {y}", weekdayNoYear: "{ws}, {d}. {ms}", month: "{m} {y}" },
    group: ".",
    decimal: ",",
    hasSingular: true,
    list: { pair: " und ", between: ", ", last: " und " },
    sentenceGap: " ",
    sentenceEnd: ".",
    numberWords: null,
  },
  fr: {
    months: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
    monthsShort: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juill.", "août", "sept.", "oct.", "nov.", "déc."],
    weekdays: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
    weekdaysShort: ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."],
    dates: { long: "{d} {m} {y}", short: "{d} {ms} {y}", shortNoYear: "{d} {ms}", weekday: "{ws} {d} {ms} {y}", weekdayNoYear: "{ws} {d} {ms}", month: "{m} {y}" },
    group: "\u00a0",
    decimal: ",",
    hasSingular: true,
    list: { pair: " et ", between: ", ", last: " et " },
    sentenceGap: " ",
    sentenceEnd: ".",
    numberWords: null,
  },
  es: {
    months: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
    monthsShort: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"],
    weekdays: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
    weekdaysShort: ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"],
    dates: { long: "{d} de {m} de {y}", short: "{d} {ms} {y}", shortNoYear: "{d} {ms}", weekday: "{ws}, {d} {ms} {y}", weekdayNoYear: "{ws}, {d} {ms}", month: "{m} de {y}" },
    group: ".",
    decimal: ",",
    hasSingular: true,
    list: { pair: " y ", between: ", ", last: " y " },
    sentenceGap: " ",
    sentenceEnd: ".",
    numberWords: null,
  },
  ko: {
    months: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"],
    monthsShort: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"],
    weekdays: ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"],
    weekdaysShort: ["일", "월", "화", "수", "목", "금", "토"],
    dates: { long: "{y}년 {m} {d}일", short: "{y}년 {ms} {d}일", shortNoYear: "{ms} {d}일", weekday: "{y}년 {ms} {d}일 ({ws})", weekdayNoYear: "{ms} {d}일 ({ws})", month: "{y}년 {m}" },
    group: ",",
    decimal: ".",
    hasSingular: false,
    list: { pair: ", ", between: ", ", last: ", " },
    sentenceGap: " ",
    sentenceEnd: ".",
    numberWords: null,
  },
};
