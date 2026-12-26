import { readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

import { LOCALE_LIST } from "./i18n.constants";
import { areaFiles, flatMessages, messageTree } from "./messageFiles";

/** A key written twice in one object, which JSON.parse takes without a word. */
function repeatedKeys(path: string): string[] {
  const source = ts.parseJsonText(path, readFileSync(path, "utf8"));
  const repeated: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const names = node.properties.map((property) => ts.isStringLiteral(property.name!) ? property.name!.text : property.name!.getText(source));
      repeated.push(...names.filter((name, at) => names.indexOf(name) !== at));
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return repeated;
}

/** What a message is filled with: its `{names}`, but not the number a plural is picked by. */
const gaps = (message: string) => [...new Set([...message.matchAll(/\{(\w+)(?:\}|,\s*plural,)|<(\w+)><\/\2>/g)].map((match) => match[1] ?? match[2]!))].sort();
/** The tags it opens: a link or an emphasis, which a language may leave out and may not invent. */
const tags = (message: string) => [...message.matchAll(/<([\w-]+)>/g)].map((match) => match[1]!);

const english = new Map(flatMessages(messageTree("en")));

describe.each(LOCALE_LIST)("messages/%s", (locale) => {
  it("writes no key twice in a file", () => {
    for (const file of areaFiles(locale)) expect(repeatedKeys(join(process.cwd(), "messages", locale, file)), file).toEqual([]);
  });

  it("has English's files and keys, and no others", () => {
    expect(areaFiles(locale)).toEqual(areaFiles("en"));
    expect(flatMessages(messageTree(locale)).map(([key]) => key).sort()).toEqual([...english.keys()].sort());
  });

  it("leaves no message blank and keeps every gap English fills", () => {
    for (const [key, message] of flatMessages(messageTree(locale))) {
      expect(message.trim(), `${locale} ${key}`).not.toBe("");
      expect(gaps(message), `${locale} ${key}`).toEqual(gaps(english.get(key)!));
      for (const tag of tags(message)) expect(tags(english.get(key)!), `${locale} ${key}`).toContain(tag);
    }
  });
});
