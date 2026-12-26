import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { Locale } from "./i18n.types";

/**
 * Any language's messages and review records, whole, read off disk. For the tests and the review sheets only: a page
 * reads the offered languages alone, and no page reads a record.
 */
import { mergeInto } from "./messageTree";
import type { MessageTree } from "./messages.types";
export { flatMessages } from "./messageTree";

export type ReviewRecord = {
  /** The fingerprint of the words this record is about: words changed since count as unreviewed. */
  of: string;
  back?: string;
  review?: { by: "agent" | "person"; on: string };
  ask?: string;
  /** Where the site already said these words, in a record with `site`. */
  where?: string;
  site?: boolean;
  /** A singular wording in a language that has no singular, so no message holds it. */
  unused?: string;
};

const ROOT = join(process.cwd(), "messages");

export function areaFiles(locale: Locale): string[] {
  return readdirSync(join(ROOT, locale)).filter((file) => file.endsWith(".json")).sort();
}

export function messageTree(locale: Locale): MessageTree {
  return areaFiles(locale).reduce((all, file) => mergeInto(all, JSON.parse(readFileSync(join(ROOT, locale, file), "utf8")) as MessageTree), {} as MessageTree);
}

/** Placeholders in the original wording, including the empty tags a component fills with a node. */
export function placeholdersIn(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}|<(\w+)><\/\2>/g)].map((match) => match[1] ?? match[2]!);
}

export function reviewRecords(locale: Locale): Record<string, ReviewRecord> {
  const dir = join(ROOT, "review", locale);
  return Object.assign({}, ...readdirSync(dir).sort().map((file) => JSON.parse(readFileSync(join(dir, file), "utf8")) as Record<string, ReviewRecord>));
}
