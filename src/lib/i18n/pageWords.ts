import { readFileSync } from "node:fs";
import { join } from "node:path";

import { englishSurfaceNames } from "@/components/board/boardNames";
import { playerNumberName } from "@/lib/gomoku/seatWords";
import { translatorFor } from "./translations";
import { QUICK_PHRASES, storedReaction } from "@/lib/history/reactions.constants";
import { unpackText } from "@/lib/packed/pack";
import { englishCountryNames } from "@/lib/social/countries";

import type { Locale } from "./i18n.types";
import { messagesFor } from "./messageRegistry";
import type { MessageTree } from "./messages.types";
import { jaText } from "./jaText";
import type { JaText } from "./jaText.types";
import type { PageText, PageWordsManifest, WordsNeeded } from "./pageWords.types";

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
  const part: Fields = { labels: text.labels };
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

/** Copy just the requested leaves, preserving the nesting expected by next-intl. */
export function messagesNamed(tree: MessageTree, keys: readonly string[]): MessageTree {
  const part: MessageTree = {};
  for (const key of keys) {
    const path = key.split(".");
    const leaf = path.pop()!;
    let from = tree;
    let into = part;
    for (const segment of path) {
      from = from[segment] as MessageTree;
      into = (into[segment] ??= {}) as MessageTree;
    }
    into[leaf] = from[leaf]!;
  }
  return part;
}

/** The root's words or the extra ones a page needs in the browser. */
export function pageWords(locale: Locale, section: string = "base"): PageText {
  const needed = section === "base" ? manifest().base : manifest().sections[section];
  if (needed === undefined) throw new Error(`No words are listed for ${section}. Run pnpm i18n:text.`);
  return {
    surfaces: locale !== "en" && needed.phrases.includes("boardlook.themeShinkaya") ? englishSurfaceNames() : undefined,
    pairNames: locale !== "en" && needed.phrases.includes("gomoku.playerNumber")
      ? [1, 2, 3, 4].map((number) => playerNumberName(translatorFor("en"), number))
      : undefined,
    reactions: locale !== "en" && needed.phrases.includes("played.quickHello")
      ? Object.fromEntries(QUICK_PHRASES.map(({ phrase }) => [phrase, storedReaction(phrase)]))
      : undefined,
    countries: locale !== "en" && needed.phrases.includes("countries.JP") ? englishCountryNames() : undefined,
    messages: messagesNamed(messagesFor(locale), needed.phrases),
    copy: locale === "en" ? undefined : wordsNamed(jaText(locale), needed),
  };
}
