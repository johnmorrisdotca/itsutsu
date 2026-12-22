import { readFileSync } from "node:fs";
import { join } from "node:path";

import { unpackText } from "@/lib/packed/pack";

import type { TextLocale } from "./copyLocale";
import { jaText } from "./jaText";
import type { JaText } from "./jaText.types";
import type { PageWordsManifest, WordsNeeded } from "./pageWords.types";

let listed: PageWordsManifest | null = null;

/** Read once, by a literal path so a function's build traces the file. */
function manifest(): PageWordsManifest {
  listed ??= JSON.parse(unpackText(readFileSync(join(process.cwd(), "src/lib/i18n", "pageWords.generated.json.br")))) as PageWordsManifest;
  return listed;
}

type Fields = Record<string, unknown>;

/** The part of the dictionary this list names, shaped as the dictionary is. */
export function wordsNamed(text: JaText, needed: WordsNeeded): JaText {
  const all = text as unknown as Fields;
  const phrases = Object.fromEntries(needed.phrases.flatMap((key) => (text.phrases[key as never] === undefined ? [] : [[key, text.phrases[key as never]]])));
  const part: Fields = { phrases, labels: text.labels };
  for (const table of needed.copy) {
    let from: unknown = all;
    let into = part;
    const path = table.split(".");
    for (const [at, name] of path.entries()) {
      from = (from as Fields | undefined)?.[name];
      if (at === path.length - 1) into[name] = from;
      else into = (into[name] ??= {}) as Fields;
    }
  }
  return part as unknown as JaText;
}

/** The words the browser is handed: every page's (`base`), or what one top folder of `app` adds to them. */
export function pageWords(locale: TextLocale, section: string = "base"): JaText {
  const needed = section === "base" ? manifest().base : manifest().sections[section];
  if (needed === undefined) throw new Error(`No words are listed for ${section}; run pnpm i18n:text.`);
  return wordsNamed(jaText(locale), needed);
}
