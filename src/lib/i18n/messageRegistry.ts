import type { Locale } from "./i18n.types";
import type { MessageTree } from "./messages.types";
import type { PageText } from "./pageWords.types";

const trees = new Map<Locale, MessageTree>();
let load: ((locale: Locale) => MessageTree) | undefined;

export function registerMessageLoader(reader: (locale: Locale) => MessageTree) {
  load = reader;
  trees.clear();
}

/** A server reads a language once. A browser receives the messages needed by its page. */
export function messagesFor(locale: Locale): MessageTree {
  let tree = trees.get(locale);
  if (!tree) {
    if (!load) throw new Error(`Missing messages for ${locale}`);
    tree = load(locale);
    trees.set(locale, tree);
  }
  return tree;
}

/** Stored game names, reaction values, country names and surface identifiers are stable across languages. */
export const stored: Pick<PageText, "surfaces" | "pairNames" | "reactions" | "countries"> = {};

export function registerPageMessages(locale: Locale, text: PageText) {
  if (typeof window === "undefined") return;
  trees.set(locale, text.messages);
  if (text.surfaces) stored.surfaces = text.surfaces;
  if (text.pairNames) stored.pairNames = text.pairNames;
  if (text.reactions) stored.reactions = text.reactions;
  if (text.countries) stored.countries = text.countries;
}
