import { translatorFor } from "@/lib/i18n/translations";
import { describe, expect, it } from "vitest";

import { inReadersLanguage } from "./guestName";
import { shownName } from "./shownName";

describe("a member who has not chosen a name", () => {
  it("is shown as Guest to a reader of English, and ゲスト to a reader of Japanese", () => {
    const shown = shownName("Guest 4F2K");
    expect(shown).toBe("Guest 4.");
    expect(inReadersLanguage(shown, translatorFor("en"))).toBe("Guest 4.");
    expect(inReadersLanguage(shown, translatorFor("ja"))).toBe("ゲスト 4.");
    expect(inReadersLanguage("Guest 4F2K", translatorFor("ja"))).toBe("ゲスト 4F2K");
  });

  it("leaves every other name as it is, even one that begins with the word", () => {
    for (const name of ["Sakura S.", "Guestimate", "Guest Star", "Kenji"]) expect(inReadersLanguage(name, translatorFor("ja"))).toBe(name);
  });
});
