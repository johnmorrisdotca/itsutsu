import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { DraftLocale } from "./copyLocale";
import type { Dictionary } from "./dictionaries";
import type { DraftedPhrase } from "./dictionaries/ja.drafted.constants";
import type { JaCopyText } from "./jaText.types";
import { textOf } from "./jaText.build";

type Fields = Record<string, unknown>;

function record(value: unknown): value is Fields {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** Merge areas which share a section, refusing two files that claim the same entry. */
function merge(target: Fields, fields: Fields, path: string): void {
  for (const [key, value] of Object.entries(fields)) {
    const existing = target[key];
    if (existing === undefined) target[key] = value;
    else if (record(existing) && record(value)) merge(existing, value, path + "." + key);
    else throw new Error(`Repeated dictionary entry in ${path}.${key}`);
  }
}

export function draftedText(locale: DraftLocale) {
  const fields: Fields = {};
  for (const directory of ["dictionaries", "../xp"]) {
    const dir = join(__dirname, directory);
    for (const file of readdirSync(dir).sort()) {
      if (!file.endsWith(".json") || !file.split(".").includes(locale)) continue;
      merge(fields, JSON.parse(readFileSync(join(dir, file), "utf8")), file);
    }
  }

  const { phrases, levels, awards, importedVolumes, attribution, families, alsoListed, secondStone, labels, ...copy } = fields;
  const stripBack = ({ back, ...row }: Fields) => {
    if (typeof back !== "string" || !back.trim()) throw new Error("Missing English back-translation");
    return row;
  };
  const rows = (table: unknown, read: (row: Fields) => unknown) =>
    Object.fromEntries(Object.entries(table as Record<string, Fields>).map(([key, row]) => [key, read(row)]));
  const domain = {
    ...copy,
    levels: (levels as Fields[]).map((row) => {
      const { name, note } = stripBack(row);
      return { name, note };
    }),
    awards: rows(awards, stripBack),
    importedVolumes: rows(importedVolumes, stripBack),
    attribution: (attribution as Fields).paragraphs,
    families: rows(families, (row) => row.blurb),
    alsoListed: rows(alsoListed, (row) => row.why),
    secondStone: rows(secondStone, (row) => row.label),
  };
  const drafted = phrases as Record<keyof Dictionary, DraftedPhrase & { where?: string }>;
  return {
    drafted,
    phrases: Object.fromEntries(Object.entries(drafted).map(([key, row]) => [key, row.text])) as Dictionary,
    copy: { ...(textOf(domain) as JaCopyText), labels: rows(labels ?? {}, (row) => stripBack(row).text) as Record<string, string> },
  };
}
