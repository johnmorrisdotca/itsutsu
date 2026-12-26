import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { Locale } from "./i18n.types";
import { mergeInto } from "./messageTree";
import type { MessageTree } from "./messages.types";

/** Only the two offered directories are traced. The review files and waiting languages stay outside the build. */
export function loadMessages(locale: Locale): MessageTree {
  if (locale !== "en" && locale !== "ja") throw new Error(`Messages are unavailable for ${locale}`);
  const root = locale === "ja" ? join(process.cwd(), "messages/ja") : join(process.cwd(), "messages/en");
  const tree: MessageTree = {};
  for (const file of readdirSync(root)) {
    if (file.endsWith(".json")) mergeInto(tree, JSON.parse(readFileSync(join(root, file), "utf8")) as MessageTree);
  }
  return tree;
}
