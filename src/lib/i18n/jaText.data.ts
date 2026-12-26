import { readFileSync } from "node:fs";
import { join } from "node:path";

import { unpackText } from "@/lib/packed/pack";
import type { JaText } from "./jaText.types";

/** Keep the waiting languages out of every function, including the proxy. */
export function loadJaText(): JaText {
  const file = unpackText(readFileSync(join(process.cwd(), "src/lib/i18n", "jaText.generated.json.br")));
  return JSON.parse(file) as JaText;
}
