import { translatorFor } from "@/lib/i18n/translations";

import type { RefusalCode, RefusalPart, RefusalValue, RefusalValues, Said } from "./refusal.types";

/** The English sentence accompanies its key for scripts, logs and clients that have yet to learn the key. */
function plain(value: RefusalValue): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return clause(english(value.code, value.values));
}

/** A refusal said inside another ends where the outer one does: "Not solved: {reason}." has its own full stop. */
export function clause(sentence: string): string {
  return sentence.replace(/[.。]$/, "");
}

/** The refusal in English, its values filled and any refusal inside them said the same way. */
export function english(code: RefusalCode, values?: RefusalValues): string {
  const t = translatorFor('en');
  if (values === undefined) return t(code);
  const filled: Record<string, string> = {};
  for (const [name, value] of Object.entries(values)) filled[name] = plain(value);
  return t(code, filled);
}

/** Whether a string is the key of a refusal: a schema's `message` is one, so a route can say which rule a body broke. */
export function isRefusalCode(value: unknown): value is RefusalCode {
  return typeof value === "string" && /^(err|chk)\./.test(value) && translatorFor("en").has(value as RefusalCode);
}

/** The refusal a failed parse names first: the key its rule gave as its message, or `fallback` for a rule that gave none. */
export function issueCode(issues: readonly { message: string }[], fallback: RefusalCode): RefusalCode {
  const named = issues[0]?.message;
  return isRefusalCode(named) ? named : fallback;
}

/** A refusal ready to send: the key, its values and the English sentence beside them. */
export function said(code: RefusalCode, values?: RefusalValues): Said {
  return values === undefined ? { error: english(code), code } : { error: english(code, values), code, values };
}

/** The part of a refusal a value carries: the key and values with no sentence, which the page says in its own language. */
export function partOf(code: RefusalCode, values?: RefusalValues): RefusalPart {
  return values === undefined ? { code } : { code, values };
}
