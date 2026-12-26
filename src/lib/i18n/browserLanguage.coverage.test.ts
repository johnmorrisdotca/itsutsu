import { readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

import { browserFiles } from "./pageWords.build";

/**
 * A BROWSER HOLDS THE WORDS OF ONE LANGUAGE, THE READER'S. Many helpers take the reader's translator last and speak
 * English without it, or take a language and mean English, which a server can always do; in a page read in Japanese the same call finds no English and the
 * page stops. So code a browser may run hands every such helper its translator and never asks for English itself.
 */

/**
 * Files that may name English: three are handed the English they keep as data, three speak it on the server alone, one
 * is an English table that `puzzleTable` lays the reader's words over, and one reads a level's kanji, the same in both.
 */
const NAMES_ENGLISH = [
  "components/board/boardNames.ts",
  "lib/gomoku/party/pairGo.ts",
  "lib/history/reactions.constants.ts",
  "lib/api/refusal.ts",
  "lib/record/sgf.ts",
  "lib/history/completedFilter.ts",
  "lib/puzzles/puzzles.constants.ts",
  "lib/xp/levelNames.ts",
];

const ENGLISH = /^translatorFor\((?:["']en["']|DEFAULT_LOCALE)\)$/;

/** A parameter that means English when it is left out: a translator, or a language. */
const speaksEnglish = ({ initializer, type }: ts.ParameterDeclaration) =>
  initializer !== undefined && (ENGLISH.test(initializer.getText()) || (type?.getText() === "Locale" && /^(?:"en"|DEFAULT_LOCALE)$/.test(initializer.getText())));

const sources = browserFiles().map((path) => ({
  path,
  tree: ts.createSourceFile(path, readFileSync(join(process.cwd(), "src", path), "utf8"), ts.ScriptTarget.Latest, true),
}));

const bare = (path: string) => path.replace(/\.tsx?$/, "");

function each(node: ts.Node, visit: (node: ts.Node) => void): void {
  visit(node);
  ts.forEachChild(node, (child) => each(child, visit));
}

/** Each helper that speaks English without a translator, by its file and name, with how many arguments it takes to be given one. */
const helpers = new Map<string, number>();
for (const { path, tree } of sources) {
  each(tree, (node) => {
    if (!ts.isFunctionDeclaration(node) || node.name === undefined) return;
    const at = node.parameters.findIndex(speaksEnglish);
    if (at !== -1) helpers.set(`${bare(path)} ${node.name.text}`, at + 1);
  });
}

/** The helpers a file can call by a plain name: its own, and the ones it imports. */
function helpersIn(path: string, tree: ts.SourceFile): Map<string, number> {
  const here = new Map<string, number>();
  for (const [helper, takes] of helpers) {
    const [from, name] = helper.split(" ") as [string, string];
    if (from === bare(path)) here.set(name, takes);
  }
  for (const line of tree.statements) {
    if (!ts.isImportDeclaration(line) || !line.importClause?.namedBindings || !ts.isNamedImports(line.importClause.namedBindings)) continue;
    const spec = (line.moduleSpecifier as ts.StringLiteral).text;
    const from = spec.startsWith("@/") ? spec.slice(2) : normalize(join(dirname(path), spec));
    for (const { name, propertyName } of line.importClause.namedBindings.elements) {
      const takes = helpers.get(`${from} ${(propertyName ?? name).text}`);
      if (takes !== undefined) here.set(name.text, takes);
    }
  }
  return here;
}

describe("code a browser may run", () => {
  it("has helpers that speak English by default, or this test reads nothing", () => {
    expect(helpers.size).toBeGreaterThan(20);
  });

  it("hands each of them the reader's translator", () => {
    const missing: string[] = [];
    for (const { path, tree } of sources) {
      if (NAMES_ENGLISH.includes(path)) continue;
      const here = helpersIn(path, tree);
      each(tree, (node) => {
        if (!ts.isCallExpression(node) || !ts.isIdentifier(node.expression)) return;
        const takes = here.get(node.expression.text);
        if (takes !== undefined && node.arguments.length < takes) missing.push(`${path}: ${node.getText().slice(0, 100)}`);
      });
    }
    expect(missing).toEqual([]);
  });

  it("never asks for English itself", () => {
    const asked: string[] = [];
    for (const { path, tree } of sources) {
      if (NAMES_ENGLISH.includes(path)) continue;
      each(tree, (node) => {
        if (ts.isCallExpression(node) && ENGLISH.test(node.getText()) && !ts.isParameter(node.parent)) asked.push(path);
      });
    }
    expect(asked).toEqual([]);
  });
});
