import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import ts from "typescript";

import { flatMessages, messageTree } from "./messageFiles";

import type { PageWordsManifest, WordsNeeded } from "./pageWords.types";

const PHRASE_KEYS = flatMessages(messageTree("en")).map(([key]) => key);

/**
 * WHICH WORDS EACH PART OF THE SITE NEEDS IN THE BROWSER.
 *
 * A Server Component is drawn with the whole dictionary and sends words, not keys, so only what a Client Component
 * can ask for has to travel. This follows the imports of every page from its "use client" modules down, and notes
 * each phrase key they name (or build from a prefix) and each table of copy they read. `pageWords.coverage.test.ts`
 * holds the written manifest to what this finds.
 */

const SOURCE = join(process.cwd(), "src");
const APP = join(SOURCE, "app");
/** The site's own root layout and every page under it. */
const SITE = join(APP, "(site)");

/** The whole catalogue and how it is read: following these would make every module need every word. */
const NOT_FOLLOWED = /i18n\/(i18n\.constants|jaText|translations|messageRegistry|messageData)\.ts$/;

/** A key that arrives as a value, from a server's answer, which no literal here names. */
const HANDED_IN: Readonly<Record<string, string>> = { "lib/api/refusalText.ts": "err." };

/** Kept pages use the same sections as the pages they draw. */
const KEPT_PAGES = new Set(["stranger"]);

type Module = { client: boolean; action: boolean; imports: string[]; keys: Set<string>; copy: Set<string> };

const known = new Set<string>(PHRASE_KEYS);
const modules = new Map<string, Module>();

function resolve(from: string, spec: string): string | null {
  const base = spec.startsWith("@/") ? join(SOURCE, spec.slice(2)) : spec.startsWith(".") ? join(dirname(from), spec) : null;
  if (base === null) return null;
  return [`${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx"), base].find((path) => existsSync(path) && statSync(path).isFile()) ?? null;
}

/** The table a `jaText(…).a.b` or a `puzzleTable(…, "name")` reads. */
function copyRead(node: ts.Node): string | null {
  if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
    const name = node.arguments[1];
    const group = node.expression.text === "puzzleTable" ? "puzzles" : node.expression.text === "partyTable" ? "party" : null;
    if (group !== null) return name !== undefined && ts.isStringLiteralLike(name) ? `${group}.tables.${name.text}` : `${group}.tables`;
  }
  if (ts.isPropertyAccessExpression(node) && ts.isCallExpression(node.expression) && node.expression.expression.getText() === "jaText") {
    const path = [node.name.text];
    let at: ts.Node = node;
    while (ts.isPropertyAccessExpression(at.parent) && at.parent.expression === at) {
      at = at.parent;
      path.push((at as ts.PropertyAccessExpression).name.text);
    }
    if (path[0] === "puzzles" || path[0] === "party") return path.slice(0, path[1] === "tables" ? 3 : 2).join(".");
    return path[0]!;
  }
  return null;
}

function read(path: string): Module {
  const found = modules.get(path);
  if (found) return found;
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
  const directive = (word: string) => source.statements.some((line) => ts.isExpressionStatement(line) && ts.isStringLiteral(line.expression) && line.expression.text === word);
  const entry: Module = { client: directive("use client"), action: directive("use server"), imports: [], keys: new Set(), copy: new Set() };
  const prefixed = (prefix: string) => PHRASE_KEYS.filter((key) => key.startsWith(prefix)).forEach((key) => entry.keys.add(key));
  const follow = (spec: string) => {
    const to = resolve(path, spec);
    if (to !== null && /\.tsx?$/.test(to) && !NOT_FOLLOWED.test(to)) entry.imports.push(to);
  };
  const visit = (node: ts.Node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) {
      const typeOnly = ts.isImportDeclaration(node) ? node.importClause?.isTypeOnly : node.isTypeOnly;
      if (!typeOnly) follow((node.moduleSpecifier as ts.StringLiteral).text);
      return;
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const [spec] = node.arguments;
      if (spec && ts.isStringLiteralLike(spec)) follow(spec.text);
    }
    if (ts.isStringLiteralLike(node)) {
      if (known.has(node.text)) entry.keys.add(node.text);
      else if (known.has(`${node.text}.one`)) prefixed(`${node.text}.`);
    }
    if (ts.isTemplateExpression(node) && /^[a-z]+\.[A-Za-z.]*$/.test(node.head.text)) prefixed(node.head.text);
    const table = copyRead(node);
    if (table !== null) entry.copy.add(table);
    ts.forEachChild(node, visit);
  };
  visit(source);
  const handed = HANDED_IN[relative(SOURCE, path)];
  if (handed !== undefined) prefixed(handed);
  modules.set(path, entry);
  return entry;
}

/** What the Client Components under these files can ask for, and the files that ask. */
function needed(entries: readonly string[]): { keys: Set<string>; copy: Set<string>; files: Set<string> } {
  const keys = new Set<string>();
  const copy = new Set<string>();
  const files = new Set<string>();
  const seen = new Set<string>();
  const queue: [string, boolean][] = entries.map((entry) => [entry, false]);
  while (queue.length > 0) {
    const [path, under] = queue.pop()!;
    const from = read(path);
    const client = under || from.client;
    const mark = `${client} ${path}`;
    if (seen.has(mark) || from.action) continue;
    seen.add(mark);
    if (client) {
      files.add(path);
      from.keys.forEach((key) => keys.add(key));
      from.copy.forEach((table) => copy.add(table));
    }
    for (const to of from.imports) queue.push([to, client]);
  }
  return { keys, copy, files };
}

function files(dir: string, names: RegExp): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path, names) : names.test(entry.name) ? [path] : [];
  });
}

const DRAWN = /^(page|layout|template|error|not-found|loading|default)\.tsx$/;

/** How a page or a layout says it adds a folder's words: `<PageWords section="…">` or `withWords("…", Page)`. */
const DECLARED = /(?:<PageWords section=|withWords\()"([^"]+)"/;

export function declaredSection(path: string): string | null {
  return DECLARED.exec(readFileSync(path, "utf8"))?.[1] ?? null;
}

/**
 * The files each declared section is drawn from: a page's declaration covers that page, a layout's every file under
 * its folder that declares nothing itself.
 */
function sectionFiles(): Map<string, string[]> {
  const drawn = files(APP, DRAWN);
  const sections = new Map<string, string[]>();
  const own = drawn.filter((path) => declaredSection(path) !== null);
  for (const path of own) {
    const name = declaredSection(path)!;
    const under = path.endsWith("layout.tsx") ? drawn.filter((other) => other === path || (other.startsWith(`${dirname(path)}/`) && declaredSection(other) === null)) : [path];
    sections.set(name, [...new Set([...(sections.get(name) ?? []), ...under])]);
  }
  return sections;
}

/** The root layout's words, the home page's with them, then what each declared section needs on top. */
export function buildPageWords(): PageWordsManifest {
  const own = readdirSync(SITE).filter((name) => DRAWN.test(name)).map((name) => join(SITE, name));
  const base = needed(own);
  const less = (all: Set<string>, held: Set<string>) => PHRASE_KEYS.filter((key) => all.has(key) && !held.has(key));
  const words = (phrases: readonly string[], copy: Set<string>): WordsNeeded => ({ phrases, copy: [...copy].sort() });
  const sections: Record<string, WordsNeeded> = {};
  for (const [name, drawn] of [...sectionFiles()].sort(([a], [b]) => a.localeCompare(b))) {
    const need = needed(drawn);
    sections[name] = words(less(need.keys, base.keys), new Set([...need.copy].filter((table) => !base.copy.has(table))));
  }
  return { base: words(PHRASE_KEYS.filter((key) => base.keys.has(key)), base.copy), sections };
}

/** Every page but the home page's and the English tree's, with the sections drawn over it and what it can ask for. */
export function pagesAndTheirWords(): { page: string; sections: string[]; phrases: string[]; copy: string[] }[] {
  return files(SITE, /^page\.tsx$/)
    .map((path) => relative(SITE, path))
    .filter((page) => page !== "page.tsx" && !KEPT_PAGES.has(page.split("/")[0]!))
    .map((page) => {
      const layouts: string[] = [];
      for (let dir = dirname(join(SITE, page)); dir !== SITE; dir = dirname(dir)) if (existsSync(join(dir, "layout.tsx"))) layouts.push(join(dir, "layout.tsx"));
      const drawn = [join(SITE, page), ...layouts];
      const need = needed(drawn);
      return { page, sections: drawn.map(declaredSection).filter((name) => name !== null), phrases: [...need.keys], copy: [...need.copy] };
    });
}

/** Every file of ours a browser may run, by its path under src. */
export function browserFiles(): string[] {
  return [...needed(files(SITE, DRAWN)).files].map((path) => relative(SOURCE, path)).sort();
}

/** One key to a line, so a change to what a page asks for reads as that change. */
export function pageWordsJson(manifest: PageWordsManifest): string {
  return `${JSON.stringify(manifest, null, 1)}\n`;
}
