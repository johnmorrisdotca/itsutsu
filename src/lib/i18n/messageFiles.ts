import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { Locale } from "./i18n.types";

/**
 * Any language's messages and review records, whole, read off disk. For the tests and the review sheets only: a page
 * reads the offered languages alone, and no page reads a record.
 */
export type MessageTree = { [segment: string]: string | MessageTree };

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

function mergeInto(into: MessageTree, more: MessageTree): MessageTree {
  for (const [name, value] of Object.entries(more)) {
    const held = into[name];
    if (typeof value === "string") {
      if (held !== undefined) throw new Error(`Two messages are named ${name}`);
      into[name] = value;
    } else {
      if (typeof held === "string") throw new Error(`${name} is both a message and a group`);
      mergeInto((into[name] ??= {}) as MessageTree, value);
    }
  }
  return into;
}

export function messageTree(locale: Locale): MessageTree {
  return areaFiles(locale).reduce((all, file) => mergeInto(all, JSON.parse(readFileSync(join(ROOT, locale, file), "utf8")) as MessageTree), {} as MessageTree);
}

/** Every message by its dotted key. */
export function flatMessages(tree: MessageTree, prefix = ""): [string, string][] {
  return Object.entries(tree).flatMap(([name, value]) => (typeof value === "string" ? [[prefix + name, value] as [string, string]] : flatMessages(value, `${prefix}${name}.`)));
}

export function reviewRecords(locale: Locale): Record<string, ReviewRecord> {
  const dir = join(ROOT, "review", locale);
  return Object.assign({}, ...readdirSync(dir).sort().map((file) => JSON.parse(readFileSync(join(dir, file), "utf8")) as Record<string, ReviewRecord>));
}
