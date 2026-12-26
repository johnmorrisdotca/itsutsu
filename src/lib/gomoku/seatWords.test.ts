import { translatorFor } from "@/lib/i18n/translations";
import { describe, expect, it } from "vitest";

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
    expect([stoneName(translatorFor(locale), "black"), stoneName(translatorFor(locale), "white")]).toEqual([black, white]);
  });
});
