import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { COPY_LOCALES, WAITING_LOCALES } from "./copyLocale";
import { OFFERED_LOCALES, languageOptions, speaks } from "./dictionaries";
import { createTranslator } from "next-intl";
import { english, reviewedMessages } from "./messageReview";
import { flatMessages, messageTree, placeholdersIn } from "./messageFiles";
import { DEFAULT_LOCALE, LOCALES, LOCALE_LIST } from "./i18n.constants";
import { renderedSource, withoutComments } from "./rendered";

/**
 * The language gate.
 *
 * A language is cheap to declare and expensive to finish, in exactly the way
 * a rule variant is: the machinery will happily speak a language it only
 * half knows, and what gets skipped is everything that makes the result
 * readable. So the same rule applies — a half-spoken language fails the build
 * rather than shipping quietly.
 *
 * TypeScript already forces a dictionary to answer every phrase, because a
 * `Dictionary` is `Record<PhraseKey, string>`. This covers what the type
 * system cannot see: that no answer is blank, that no sentence lost the name
 * it was going to put in the gap, and that a language is offered to readers
 * only when there is something to offer them.
 *
 * WHAT IT CANNOT CHECK, said plainly because it would otherwise be taken to:
 * whether the Japanese is good Japanese. The half of it in
 * `ja.drafted.constants.ts` was written by a machine and has not been read by
 * a Japanese speaker. The gate proves the shape, never the wording — see
 * `japanese.coverage.test.ts`, which is about exactly that distinction.
 */

const PHRASE_KEYS = Object.keys(english);
const DICTIONARIES = Object.fromEntries(COPY_LOCALES.map((locale) => [locale, reviewedMessages(locale).text]));

describe("every language the site names", () => {
  it.each(LOCALE_LIST)("%s says what it calls itself", (locale) => {
    const spec = LOCALES[locale];
    expect(spec.endonym.trim()).not.toBe("");
    expect(spec.english.trim()).not.toBe("");
    expect(spec.tag.trim()).not.toBe("");
  });

  it.each(LOCALE_LIST)("%s says which script it is written in", (locale) => {
    expect(["latin", "han", "hangul"]).toContain(LOCALES[locale].script);
  });

  /*
   * Only Japanese. The kanji beside a heading is Japanese orthography, so it
   * is the Japanese word for the thing and nobody else's — a Chinese reader
   * being handed 五目並べ as their own is the mistake this flag exists to
   * make impossible to write by accident.
   */
  it("says the kanji is its own language's word for Japanese and no other", () => {
    const own = LOCALE_LIST.filter((locale) => LOCALES[locale].kanjiReadsAsOwn);
    expect(own).toEqual(["ja"]);
  });
});

describe("a language is offered only when it can be spoken", () => {
  it("offers exactly the languages that have a dictionary and are not waiting", () => {
    expect([...OFFERED_LOCALES]).toEqual(LOCALE_LIST.filter((locale) => speaks(locale)));
    /* The list is written down (`COPY_LOCALES`) so that nothing which only asks "is it offered?" has to import the words; this is what keeps it true. */
    expect([...OFFERED_LOCALES]).toEqual(LOCALE_LIST.filter((locale) => DICTIONARIES[locale] !== undefined && !WAITING_LOCALES.includes(locale)));
  });

  it("always offers the language the site is written in", () => {
    expect(OFFERED_LOCALES).toContain(DEFAULT_LOCALE);
  });

  /*
   * A picker entry that does nothing is worse than no picker entry: it is a
   * promise the site cannot keep, and it looks identical to one it can.
   */
  it("words all eight registered languages and offers the two that are ready", () => {
    expect(COPY_LOCALES).toEqual(LOCALE_LIST);
    expect(OFFERED_LOCALES).toEqual(["en", "ja"]);
  });

  it("gives the picker everything it needs to draw a language", () => {
    const options = languageOptions();
    expect(options.map((one) => [one.locale, one.endonym])).toEqual([
      ["en", "English"], ["ja", "日本語"],
    ]);
    for (const option of options) {
      expect(option.endonym.trim()).not.toBe("");
      expect(option.english.trim()).not.toBe("");
      expect(option.tag.trim()).not.toBe("");
    }
  });
});

describe.each(COPY_LOCALES)("%s, as a language the site is worded in", (locale) => {
  const dictionary = DICTIONARIES[locale];

  it("answers every phrase", () => {
    expect(dictionary).toBeDefined();
    for (const key of PHRASE_KEYS) {
      expect(dictionary?.[key], `${locale} has nothing for ${key}`).toBeTypeOf("string");
    }
  });

  it("answers none of them with a blank", () => {
    for (const key of PHRASE_KEYS) {
      expect(dictionary?.[key]?.trim(), `${locale} answers ${key} with a blank`).not.toBe("");
    }
  });

  /*
   * A dropped placeholder is a sentence with a hole where a game's name
   * should be, and nothing else would report it: the page renders, the
   * sentence reads, and the name is simply gone. An added one is worse — it
   * renders `{game}` at a reader.
   */
  it("keeps every name the English sentence was going to fill in", () => {
    for (const key of PHRASE_KEYS) {
      const wanted = [...placeholdersIn(english[key])].sort();
      const got = [...placeholdersIn(dictionary?.[key] ?? "")].sort();
      expect(got, `${locale} changed the placeholders in ${key}`).toEqual(wanted);
    }
  });

  it("can be spoken without throwing", () => {
    const tree = messageTree(locale);
    const t = createTranslator({ locale, messages: tree as Record<string, string>, onError: (error) => { throw error; } });
    for (const [key, text] of flatMessages(tree)) {
      const vars = Object.fromEntries(placeholdersIn(text).map((name) => [name, name]));
      const marks = Object.fromEntries([...text.matchAll(/<([\w-]+)>/g)].map((match) => [match[1]!, (content: string) => content]));
      expect(t.markup(key, { ...vars, ...marks, quantity: 2 }), key).toBeTypeOf("string");
    }
  });
});

describe("the English catalogue", () => {
  /*
   * A phrase the site never says.
   *
   * It costs more than the dead line suggests. Every phrase in this catalogue
   * needs Japanese, and every piece of Japanese a machine wrote lands on the
   * review sheet as a row somebody is asked to read — so an unused phrase
   * spends a Japanese reader's attention on words that appear on no page. It
   * happened the moment the front-door work landed: the footer's Champions
   * link and the rules page's "Who is best at it" both went, the ladder having
   * moved onto the game's own page, and both phrases sat here afterwards
   * looking exactly like phrases that were still in use.
   *
   * Read as a string literal, because that is how every call site names one.
   *
   * AND WITH THE COMMENTS TAKEN OUT, which is the difference between this
   * proving something and appearing to. It read the raw source until the
   * address restructure, and the comment written to explain why Rules and
   * Every game had left the colophon named `nav.rules` and `nav.everyGame` in
   * prose — so the two keys it was supposed to catch were certified as in use
   * by the very note saying they were not. Tested deliberately before it was
   * changed: a probe naming two dead keys in a comment turned a red run green.
   *
   * It is the same failure the Japanese gate beside it already knew about and
   * already stripped comments for, which is why `withoutComments` is now a
   * module both of them share rather than a helper one of them happened to
   * have.
   */
  it("says nothing the site never says", () => {
    const source = renderedSource();
    /*
     * A counted noun is a pair, `count.move.one` and `count.move.other`, and a
     * page names its base — `say.count("count.move", n)` or `say.form(...)` —
     * so either the pair's base or the whole key is a way to say it.
     */
    const unused = PHRASE_KEYS.filter((key) => {
      const base = /^(.*)\.(?:one|other)$/.exec(key)?.[1];
      return !source.includes(`"${key}"`) && !(base !== undefined && source.includes(`"${base}"`));
    });
    expect(unused, "these phrases are in the catalogue and on no page").toEqual([]);
  });

  /*
   * The check above, checked. A gate that reads what a reader sees is only
   * worth having if it can still tell the two apart, and this is the case it
   * got wrong: a key named in a comment and nowhere else.
   */
  it("is not satisfied by a phrase key that only appears in a comment", () => {
    const key = PHRASE_KEYS[0] as string;
    for (const mention of [`// "${key}"`, `/* "${key}" */`]) {
      expect(
        withoutComments(mention).includes(`"${key}"`),
        "a key named only in a comment must not count as rendered",
      ).toBe(false);
    }
    // And a real call site still counts, or the gate would fail on everything.
    expect(withoutComments(`say("${key}")`)).toContain(`"${key}"`);
  });

  it("names every phrase in kebab-free dotted sections", () => {
    for (const key of PHRASE_KEYS) expect(key).toMatch(/^[a-z]+(?:\.[a-zA-Z]+)+$/);
  });

  it("has nothing blank in it", () => {
    for (const key of PHRASE_KEYS) expect(english[key].trim()).not.toBe("");
  });

  /*
   * The site's own name is not a phrase, and must never become one. "Itsutsu
   * 五つ" is what this place is called; a reader in another language is not
   * looking at a different site. Leaving it out of the catalogue makes it
   * untranslatable — there is no key to answer.
   */
  it("holds no phrase that is the site's own name", () => {
    for (const key of PHRASE_KEYS) {
      expect(english[key]).not.toContain("Itsutsu");
      expect(english[key]).not.toContain("五つ");
    }
  });
});

/*
 * The XP toast, which shipped speaking English to everybody.
 *
 * 0.158.4 landed it with five fixed strings in `xp.constants.ts` — "XP",
 * "Level up", "Next level:", "Dismiss", "Points earned" — beside a site that
 * had a dictionary for exactly this. A reader on ?lang=ja was paid in their
 * own language and told about it in somebody else's, and nothing here could
 * see it: the catalogue gate reads what the catalogue HAS, and a word that
 * never entered it was never missing from it.
 *
 * So this reads the toast's own source, comments stripped, and holds it to
 * two things: every one of its phrases is a catalogue key it actually says,
 * and nothing it hands a screen reader or prints is a fixed English literal.
 * Narrow on purpose — the toast is the thing that slipped past — and cheap
 * to widen to another component the day one does the same.
 */
describe("the XP toast speaks from the catalogue", () => {
  const TOAST_FILES = [
    "src/components/xp/XpToast.tsx",
    "src/components/xp/XpToastHost.tsx",
    "src/components/xp/xpToastQueue.ts",
    "src/components/xp/xp.constants.ts",
  ];
  const TOAST_PHRASES = ["xp.unit", "xp.pointsEarned", "xp.dismiss", "xp.levelUp", "xp.nextLevel"] as const;
  const source = TOAST_FILES.map((file) => withoutComments(readFileSync(file, "utf8"))).join("\n");

  it("has a phrase for each of the five things it says", () => {
    for (const key of TOAST_PHRASES) expect(PHRASE_KEYS).toContain(key);
  });

  it("says each of them through the catalogue", () => {
    for (const key of TOAST_PHRASES) expect(source, `the toast never says "${key}"`).toContain(`"${key}"`);
  });

  it("keeps none of the five as fixed English", () => {
    for (const english of ["XP", "Level up", "Next level", "Dismiss", "Points earned"]) {
      expect(source, `"${english}" is still a literal in the toast`).not.toContain(`"${english}`);
    }
  });

  /* A screen reader's name for a control is copy too, and the easiest to leave in English. */
  it("names nothing for a screen reader in a fixed string", () => {
    expect(source).not.toMatch(/aria-label=["']/);
  });
});
