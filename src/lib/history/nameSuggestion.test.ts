import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({ prisma: {} }));
vi.mock("@/lib/testMode/testMode", () => ({ HIDES_TEST_MEMBERS: {}, hiddenMemberIds: async () => [] }));

import { suggester } from "./nameSuggestion";

const find = suggester(["Tanaka Hiroshi", "Andrus Meritalu", "Chibi", "Sakura", "Renju Master", "José Álvarez", "田中太郎", "さくらんぼ"]);

describe("a search of the record that found no game", () => {
  it("is offered the name meant", () => {
    const meant: [string, string][] = [
      ["tanacka", "Tanaka"], ["tanka hiroshi", "Tanaka Hiroshi"], ["hirosi", "Hiroshi"], ["andrsu", "Andrus"], ["meritallu", "Meritalu"], ["chbi", "Chibi"], ["sakrua", "Sakura"],
      ["renju mastr", "Renju Master"], ["jose alvarez", "José Álvarez"], ["さくらんば", "さくらんぼ"],
    ];
    expect(meant.map(([typed]) => find(typed))).toEqual(meant.map(([, name]) => name));
  });

  it("is offered nothing for nonsense, numbers, short text or text a name already holds", () => {
    for (const search of ["qwertyuiop", "zzzzzz", "xkcdvq", "blorptang", "asdfghjk", "1985", "tan4ka", "tnk", "田中", "tanak", "Sakura"]) expect(find(search), search).toBeNull();
  });
});
