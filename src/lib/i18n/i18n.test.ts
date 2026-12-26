import { reviewedMessages } from "./messageReview";
import { describe, expect, it } from "vitest";

import { fill } from "./copyFill";
import { placeholdersIn } from "./messageFiles";
import { translatorFor } from "./translations";

describe("filling a sentence in", () => {
  it("puts the value where the name is", () => {
    expect(fill("Play {game} →", { game: "Hex" })).toBe("Play Hex →");
  });

  it("fills every mention of a name", () => {
    expect(fill("{a} and {a}", { a: "x" })).toBe("x and x");
  });

  /*
   * A name nobody supplied is left standing. An empty gap reads as prose and
   * would be argued with as a wording problem; `{game}` on the page reads as
   * what it is. The coverage test is what keeps either off a page.
   */
  it("leaves a name nobody supplied standing rather than blanking it", () => {
    expect(fill("Play {game} →", {})).toBe("Play {game} →");
  });

  it("finds the names a phrase expects", () => {
    expect(placeholdersIn("Every game of {game} played by {who}")).toEqual(["game", "who"]);
    expect(placeholdersIn("Object")).toEqual([]);
  });
});

describe("saying something", () => {
  it("says it in English when English is asked for", () => {
    expect(translatorFor("en")("rules.object")).toBe("Objective");
  });

  it("says it in the reader's language", () => {
    expect(translatorFor("ja")("rules.object")).toBe("目的");
    expect(translatorFor("ja")("rules.play.button")).toBe("遊ぶ →");
  });

  it("reads the selected dictionary for a newly offered language", () => {
    expect(translatorFor("de")("rules.object")).toBe(reviewedMessages("de").text["rules.object"]);
  });
});

/*
 * The owner's rule: the kanji stays put whatever language is chosen, and the
 * English half beside it is the half that switches. These are the cases that
 * rule does not state and cannot survive without.
 */
describe("LOCALE + JP", () => {
  it("leaves English exactly as it was", () => {
    expect(translatorFor("en").pair(translatorFor("en")("nav.players"), "対局者")).toEqual({
      text: "Players",
      kanji: "対局者",
    });
  });

  /*
   * The edge the rule does not mention. "Players 対局者" translated into
   * Japanese is "対局者 対局者": the pairing exists to set two scripts against
   * each other, and for a reader of that script there is no pairing left to
   * make.
   */
  it("shows no second copy to a reader of that script", () => {
    expect(translatorFor("ja").pair(translatorFor("ja")("nav.players"), "対局者")).toEqual({
      text: "対局者",
      kanji: null,
    });
  });

  /*
   * The open question, answered by the same rule rather than by taste: two
   * Han scripts stacked is the same redundancy, whichever two.
   */
  it("shows no second copy to a Chinese reader either", () => {
    expect(translatorFor("zh-Hans").pair(translatorFor("zh-Hans")("nav.players"), "対局者").kanji).toBeNull();
  });

  it("says null rather than an empty string when there is no pairing", () => {
    expect(translatorFor("ja").pair(translatorFor("ja")("nav.players"), "対局者").kanji).not.toBe("");
  });
});

describe("a name, which is nobody's to translate", () => {
  it("leaves the name in Latin script and keeps the kanji", () => {
    expect(translatorFor("en").pairName("Gomoku", "五目並べ")).toEqual({
      text: "Gomoku",
      kanji: "五目並べ",
    });
  });

  /*
   * The site already carries every game's Japanese name, beside its English
   * one, in a field it has had all along. For a Japanese reader that IS the
   * translation — so forty games are named in Japanese already, with no
   * dictionary written.
   */
  it("promotes the kanji to being the name for a Japanese reader", () => {
    expect(translatorFor("ja").pairName("Gomoku", "五目並べ")).toEqual({
      text: "五目並べ",
      kanji: null,
    });
  });

  /*
   * And does not do the same for Chinese. 五目並べ is Japanese orthography,
   * kana and all; handing it to a Chinese reader as their own word would be
   * guessing, and guessing is what this repo's rule about unanswerable
   * questions forbids.
   */
  it("does not hand Japanese orthography to a Chinese reader", () => {
    const shown = translatorFor("zh-Hant").pairName("Gomoku", "五目並べ");
    expect(shown.text).toBe("Gomoku");
    expect(shown.kanji).toBeNull();
  });

  /*
   * "No kanji" is null, never an empty string. A caller that got "" back
   * would render a gap where the pairing goes and call it a pairing — the
   * same fault as a distance measure answering 0 for "I cannot tell".
   */
  it("says null, not an empty string, for a name with no kanji", () => {
    expect(translatorFor("ja").pairName("Hex", "")).toEqual({ text: "Hex", kanji: null });
    expect(translatorFor("en").pairName("Hex", "")).toEqual({ text: "Hex", kanji: null });
    expect(translatorFor("en").pair(translatorFor("en")("nav.players"), "").kanji).toBeNull();
  });
});
