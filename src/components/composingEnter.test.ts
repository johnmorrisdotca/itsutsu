import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

/** A Japanese input method confirms a word with Enter; a browser marks that key with isComposing, or with keyCode 229. */
const FIELDS = ["src/components/live/Reactions.tsx", "src/components/puzzles/kuniate/KuniateGuess.tsx"];

describe("a field that acts on Enter", () => {
  it.each(FIELDS)("leaves the composing Enter alone: %s", (path) => {
    const source = readFileSync(path, "utf8");
    expect(source).toContain("nativeEvent.isComposing");
    expect(source).toContain("keyCode === 229");
  });
});
