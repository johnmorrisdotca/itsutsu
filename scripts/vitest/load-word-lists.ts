import { readFileSync } from "node:fs";
import { join } from "node:path";
import { unpackText } from "@/lib/packed/pack";
import { registerJaTextLoader } from "@/lib/i18n/jaRegistry";
import { registerMessageLoader } from "@/lib/i18n/messageRegistry";
import { messageTree } from "@/lib/i18n/messageFiles";
import "@/lib/i18n/jaText.server";
import { loadWordData } from "../../src/lib/puzzles/gomoji/wordData";
// Every puzzle's lists, read from their modules where there is no browser (`everyListModule.ts`).
import "../../src/lib/puzzles/everyListModule";

/*
 * GOMOJI'S WORD LISTS, LOADED BEFORE EVERY TEST FILE. The site loads a list
 * when a puzzle that uses it is prepared (`preparePuzzle`), and reading one
 * before that is an error (`wordData.ts`). Dozens of unit tests make and check
 * Gomoji, Koushi and Kumimoji puzzles directly, as the pure functions they are,
 * so the three lists are loaded here once for each file rather than in each of
 * them. The browser suite is what proves the pages load their own.
 */
await Promise.all([loadWordData("en"), loadWordData("fr"), loadWordData("de")]);

// Tests exercise the waiting languages as well as the two offered by the site.
registerMessageLoader(messageTree);
registerJaTextLoader((locale) => JSON.parse(unpackText(readFileSync(join(process.cwd(), "src/lib/i18n", `${locale}Text.generated.json.br`)))));
