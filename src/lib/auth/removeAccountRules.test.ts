import { describe, expect, it } from "vitest";

import { REMOVE_CONFIRM_WORD, removalConfirmed, removalPhrase } from "./removeAccountRules";

describe("the name typed to remove an account", () => {
  it("is the member's own name, forgiving case and spaces round it", () => {
    expect(removalConfirmed("  kiko ", "Kiko")).toBe(true);
    expect(removalConfirmed("Kik", "Kiko")).toBe(false);
    expect(removalConfirmed("", "Kiko")).toBe(false);
  });

  it("is the word when the account has no name, and only then", () => {
    expect(removalPhrase("  ")).toBe(REMOVE_CONFIRM_WORD);
    expect(removalConfirmed("Remove", "")).toBe(true);
    expect(removalConfirmed(REMOVE_CONFIRM_WORD, "Kiko")).toBe(false);
  });
});
