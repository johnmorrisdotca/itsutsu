import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

import { describe, expect, it } from "vitest";

import type { TextLocale } from "./copyLocale";
import { packText, unpackText } from "@/lib/packed/pack";

import { loadJaText } from "./jaText.data";
import { wordsNamed } from "./pageWords";
import { buildPageWords, pagesAndTheirWords, pageWordsJson } from "./pageWords.build";

/** The most phrases one part of the site may hand a browser, compressed. */
const PHRASE_LIMIT = 60_000;

const FILE = join(process.cwd(), "src/lib/i18n/pageWords.generated.json.br");
const manifest = buildPageWords();
const pages = pagesAndTheirWords();
const TEXT_LOCALES: readonly TextLocale[] = ["ja", "zh-Hans", "zh-Hant", "de", "fr", "es", "ko"];

describe("the words a page is handed", () => {
  it("are listed as the imports say (pnpm i18n:text writes the list)", () => {
    const json = pageWordsJson(manifest);
    if (process.env.JA_TEXT_WRITE === "1" && (!existsSync(FILE) || unpackText(readFileSync(FILE)) !== json)) writeFileSync(FILE, packText(json));
    expect(unpackText(readFileSync(FILE)) === json, "pageWords.generated.json is behind: run pnpm i18n:text").toBe(true);
  });

  it("cover everything each page can ask for", () => {
    for (const { page, sections, phrases, copy } of pages) {
      const held = [manifest.base, ...sections.map((name) => manifest.sections[name]!)];
      const has = new Set(held.flatMap((words) => words.phrases));
      const tables = held.flatMap((words) => words.copy);
      expect(phrases.filter((key) => !has.has(key)), `${page} lacks phrases`).toEqual([]);
      expect(copy.filter((table) => !tables.some((one) => table === one || table.startsWith(`${one}.`))), `${page} lacks copy`).toEqual([]);
    }
  });

  it.each(TEXT_LOCALES)("keep every page under the limit of phrases in %s", (locale) => {
    const text = loadJaText(locale);
    for (const { page, sections } of pages) {
      const phrases = [manifest.base, ...sections.map((name) => manifest.sections[name]!)].flatMap((words) => words.phrases);
      expect(gzipSync(JSON.stringify(wordsNamed(text, { phrases, copy: [] }).phrases)).length, page).toBeLessThan(PHRASE_LIMIT);
    }
  });
});
