import { describe, expect, it } from "vitest";

import { speaker } from "./i18n";
import { registerJaText } from "./jaRegistry";
import { jaText } from "./jaText";

describe("a name the catalogue does not hold", () => {
  it("is read from the reader's label table, and stands in English where the table has no words for it", () => {
    const text = jaText("de");
    registerJaText({ ...text, labels: { Record: "Bilanz-Probe" } }, "de");
    try {
      expect(speaker("de").pairName("Record", "戦績")).toEqual({ text: "Bilanz-Probe", kanji: "戦績" });
      expect(speaker("de").pairName("Gomoku", "五目並べ")).toEqual({ text: "Gomoku", kanji: "五目並べ" });
      expect(speaker("en").pairName("Record", "戦績")).toEqual({ text: "Record", kanji: "戦績" });
      expect(speaker("ja").pairName("Record", "戦績")).toEqual({ text: "戦績", kanji: null });
    } finally {
      registerJaText(text, "de");
    }
  });
});
