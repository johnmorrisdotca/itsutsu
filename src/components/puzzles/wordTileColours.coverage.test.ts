import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { contrastRatio, leastColourDistance } from "@/lib/ui/colourVision";

import { WORD_TILE_MARK } from "./puzzles.constants";

/**
 * THE WORD GAMES' TILES CAN BE TOLD APART BY SOMEBODY WHO SEES COLOUR
 * DIFFERENTLY, IN DARK MODE AS IN LIGHT.
 *
 * The old dark tiles put green and grey 10 to 19 apart. In light mode they
 * were only 8.1 apart with deuteranopia. Read both fills from the classes
 * so a missing colour fails by name and a change to either theme is measured.
 */

const LEAST_APART = 31;
const LEAST_CONTRAST = 4.5;

const CSS = readFileSync("src/app/globals.css", "utf8");
const DARK_START = CSS.indexOf("@media (prefers-color-scheme: dark)");

type Theme = "light" | "dark";
type Mark = keyof typeof WORD_TILE_MARK;

function token(name: string, theme: Theme): string {
  const block = theme === "dark" ? CSS.slice(DARK_START) : CSS.slice(0, DARK_START);
  const value = new RegExp(`--${name}:\\s*(#[0-9a-f]{6});`, "i").exec(block)?.[1];
  if (value === undefined) throw new Error(`globals.css has no ${theme} --${name}`);
  return value;
}

function fill(mark: Mark, theme: Theme): string {
  const pattern = theme === "dark" ? /(?:^|\s)dark:bg-\[(#[0-9a-f]{6})\](?=\s|$)/i : /(?:^|\s)bg-\[(#[0-9a-f]{6})\](?=\s|$)/i;
  const value = pattern.exec(WORD_TILE_MARK[mark])?.[1];
  if (value === undefined) throw new Error(`${mark} has no ${theme} fill`);
  return value;
}

function ink(mark: Mark, theme: Theme): string {
  const classes = WORD_TILE_MARK[mark].split(/\s+/);
  const overrides = classes.filter((word) => word.startsWith("dark:text-"));
  const colours = theme === "dark" && overrides.length > 0 ? overrides : classes.filter((word) => word.startsWith("text-"));
  const name = colours.length === 1 ? /^(?:dark:)?text-(ink|ivory)$/.exec(colours[0])?.[1] : undefined;
  if (name === undefined) throw new Error(`${mark} needs one ${theme} letter colour (ink or ivory), found ${colours.join(" ") || "none"}`);
  return token(name, classes.includes("surface-light") ? "light" : theme);
}

const MARKS = Object.keys(WORD_TILE_MARK) as Mark[];

for (const theme of ["light", "dark"] as const) {
  describe(`the word games' tiles in ${theme} mode`, () => {
    for (const [first, a] of MARKS.entries()) {
      for (const b of MARKS.slice(first + 1)) {
        it(`${a} and ${b} are at least ${LEAST_APART} apart in all three simulations`, () => {
          expect(leastColourDistance(fill(a, theme), fill(b, theme))).toBeGreaterThanOrEqual(LEAST_APART);
        });
      }
    }

    for (const mark of MARKS) {
      it(`the letter on a ${mark} tile reads at ${LEAST_CONTRAST}:1`, () => {
        expect(contrastRatio(fill(mark, theme), ink(mark, theme))).toBeGreaterThanOrEqual(LEAST_CONTRAST);
      });
    }
  });
}
