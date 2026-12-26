import { createHash } from "node:crypto";

import type { Locale } from "./i18n.types";
import { flatMessages, messageTree, reviewRecords, type ReviewRecord } from "./messageFiles";

export type Review = NonNullable<ReviewRecord["review"]>;
export type DraftedPhrase = { text: string; back: string; review?: ReviewRecord["review"]; ask?: string };
export type SitePhrase = { text: string; where: string };

export function fingerprint(text: string): string {
  return createHash("sha256").update(text).digest("hex").slice(0, 12);
}

/** The review sheet keeps one row per wording, including the two forms of a count. */
function wordings(locale: Locale, records: Record<string, ReviewRecord>) {
  const rows: Record<string, string> = {};
  for (const [key, text] of flatMessages(messageTree(locale))) {
    const plural = /^\{quantity, plural, (?:(?:=1|one) \{)?/.exec(text);
    if (!plural) {
      rows[key] = text;
      continue;
    }
    let at = plural[0].length;
    let singular = records[key + ".one"]?.unused ?? "";
    if (plural[0].endsWith("{")) {
      // A word between two placeholders can itself be "other". Find the end of the branch by depth.
      const start = at;
      let depth = 1;
      while (at < text.length && depth > 0) {
        if (text[at] === "{") depth++;
        if (text[at] === "}") depth--;
        at++;
      }
      singular = text.slice(start, at - 1);
      at++;
    }
    if (!text.startsWith("other {", at)) throw new Error("Unexpected plural in " + key);
    rows[key + ".one"] = singular;
    rows[key + ".other"] = text.slice(at + "other {".length, -2);
  }
  return rows;
}

export function reviewedMessages(locale: Locale) {
  const records = locale === "en" ? {} : reviewRecords(locale);
  const source = wordings(locale, records);
  const drafted: Record<string, DraftedPhrase> = {};
  const site: Record<string, SitePhrase> = {};
  const text: Record<string, string> = {};
  const stale: string[] = [];
  for (const [key, message] of Object.entries(source)) {
    const row = records[key];
    const wording = message.replace(/<(\w+)><\/\1>/g, "{$1}");
    text[key] = wording;
    if (!row) continue;
    const matches = fingerprint(message) === row.of;
    if (!matches) stale.push(key);
    if (row.site && matches) site[key] = { text: wording, where: row.where! };
    else drafted[key] = { text: wording, back: row.back ?? "", ask: row.ask, review: matches ? row.review : undefined };
  }
  return { text, drafted, site, stale, records };
}

export const english = reviewedMessages("en").text;
export const japanese = reviewedMessages("ja");
