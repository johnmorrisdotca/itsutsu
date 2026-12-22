import { describe, expect, it } from "vitest";

import { speaker } from "../i18n/i18n";
import { stoneName } from "./seatWords";

describe("a colour named in the reader's language", () => {
  it.each([
    ["en", "Black", "White"],
    ["ja", "黒", "白"],
    ["de", "Schwarz", "Weiß"],
    ["fr", "Noir", "Blanc"],
    ["es", "Negras", "Blancas"],
    ["ko", "흑", "백"],
    ["zh-Hans", "黑方", "白方"],
    ["zh-Hant", "黑方", "白方"],
  ] as const)("%s", (locale, black, white) => {
    expect([stoneName(speaker(locale), "black"), stoneName(speaker(locale), "white")]).toEqual([black, white]);
  });
});
