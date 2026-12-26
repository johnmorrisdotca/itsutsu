import type { Say } from "../i18n/messages.types";
import type { Locale } from "../i18n/i18n.types";
import { jaText } from "../i18n/jaText";

import type { RuleVariant } from "./gomoku.types";
import { inspiredByIn } from "./inspiredBy";
import { RULE_VARIANT_DISPLAY, type VariantCopy } from "./variants.constants";

const localized = new WeakMap<object, VariantCopy>();

/**
 * A game's copy in the reader's language.
 *
 * English is the row in `variants.constants.ts`; Japanese puts its own
 * sentences (`tagline`, `origin`, every rule bullet, the board advice) over
 * that row and keeps every field that is a name: `label`, `kanji`, `country`,
 * `wikipedia`, `inspiredBy` and `alsoKnownAs`. The Japanese result is made once
 * per game and handed back, so a client component that asks on every render
 * gets the same object each time.
 */
export function variantCopy(variant: RuleVariant, locale: Locale): VariantCopy {
  const english = RULE_VARIANT_DISPLAY[variant];
  if (locale === "en") return english;
  const ja = jaText(locale).variants[variant];
  const made = localized.get(ja);
  if (made !== undefined) return made;
  const copy: VariantCopy = { ...english, label: ja.label ?? english.label, tagline: ja.tagline, origin: ja.origin, rules: ja.rules, board: ja.board, inspiredBy: inspiredByIn(english.inspiredBy, locale) };
  localized.set(ja, copy);
  return copy;
}

/**
 * A game's name as one string in the reader's language: "Gomoku" for an
 * English reader, 五目並べ for a Japanese one. For a line of text, an option or
 * a label that cannot hold the name's component (`GameName`). A name this build
 * does not know comes back as it was stored.
 */
export function variantName(variant: string, say: Say): string {
  const copy = RULE_VARIANT_DISPLAY[variant as RuleVariant];
  return copy === undefined ? variant : say.pairName(variantCopy(variant as RuleVariant, say.locale).label, copy.kanji).text;
}
