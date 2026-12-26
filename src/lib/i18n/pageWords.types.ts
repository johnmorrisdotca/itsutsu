import type { MessageTree } from "./messages.types";
import type { JaText } from "./jaText.types";

/** The phrase keys and the tables of copy (`variants`, `puzzles.tables.look`) a part of the site needs in the browser. */
export type WordsNeeded = { phrases: readonly string[]; copy: readonly string[] };

export type PageText = { messages: MessageTree; copy?: JaText; surfaces?: Record<string, string>; pairNames?: string[]; reactions?: Record<string, string>; countries?: Partial<Record<string, string>> };

export type PageWordsManifest = { base: WordsNeeded; sections: Readonly<Record<string, WordsNeeded>> };
