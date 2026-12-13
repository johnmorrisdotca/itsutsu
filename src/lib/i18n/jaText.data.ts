import { readFileSync } from "node:fs";
import { join } from "node:path";

import { unpackText } from "@/lib/packed/pack";
import type { TextLocale } from "./copyLocale";
import type { JaText } from "./jaText.types";

/** Literal paths let the server build trace only the packed dictionaries. */
const read = {
  ja: () => unpackText(readFileSync(join(process.cwd(), "src/lib/i18n", "jaText.generated.json.br"))),
  "zh-Hans": () => unpackText(readFileSync(join(process.cwd(), "src/lib/i18n", "zh-HansText.generated.json.br"))),
  "zh-Hant": () => unpackText(readFileSync(join(process.cwd(), "src/lib/i18n", "zh-HantText.generated.json.br"))),
  de: () => unpackText(readFileSync(join(process.cwd(), "src/lib/i18n", "deText.generated.json.br"))),
  fr: () => unpackText(readFileSync(join(process.cwd(), "src/lib/i18n", "frText.generated.json.br"))),
  es: () => unpackText(readFileSync(join(process.cwd(), "src/lib/i18n", "esText.generated.json.br"))),
  ko: () => unpackText(readFileSync(join(process.cwd(), "src/lib/i18n", "koText.generated.json.br"))),
} satisfies Record<TextLocale, () => string>;

export function loadJaText(locale: TextLocale = "ja"): JaText {
  const file = read[locale]();
  const { phrases, copy } = JSON.parse(file) as { phrases: JaText["phrases"]; copy: Omit<JaText, "phrases"> };
  return { ...copy, phrases };
}
