import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { areaFiles, flatMessages, messageTree } from "./messageFiles";
import { LOCALE_LIST } from "./i18n.constants";

describe("the English messages, split by topic", () => {
  it("says every key in exactly one topic", () => {
    const keys = flatMessages(messageTree("en")).map(([key]) => key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("keeps each key under the topic named by its first word", () => {
    const topics: Record<string, string> = { nav: "site", account: "site" };
    for (const file of areaFiles("en")) {
      const tree = JSON.parse(readFileSync("messages/en/" + file, "utf8"));
      for (const [key] of flatMessages(tree)) {
        const word = key.split(".")[0]!;
        expect(topics[word] ?? word, key).toBe(file.slice(0, -5));
      }
    }
  });

  it("includes every topic in the English type and every plural in CountKey", () => {
    const source = readFileSync("src/lib/i18n/messages.types.ts", "utf8");
    const topics = [...source.matchAll(/messages\/en\/(\w+\.json)/g)].map((match) => match[1]!);
    expect(topics.sort()).toEqual(areaFiles("en"));
    const counts = flatMessages(messageTree("en")).filter(([, text]) => text.startsWith("{quantity, plural,")).map(([key]) => key);
    expect([...source.matchAll(/^  \| "([^"]+)"/gm)].map((match) => match[1]!).sort()).toEqual(counts.sort());
  });

  it("answers every key with a sentence", () => {
    for (const locale of LOCALE_LIST) {
      for (const [key, text] of flatMessages(messageTree(locale))) expect(text.length, key).toBeGreaterThan(0);
    }
  });
});
