import type { Say } from "@/lib/i18n/messages.types";

/**
 * The marks a sentence is put together with, in the reader's language: where a
 * line is made of pieces that cannot be one phrase (a link, a time that is set
 * in the reader's own zone, a name drawn as a link), the glue between them is
 * the language's. Japanese is written with full-width marks and no space after
 * them, English with the half-width ones and a space.
 */
const fullWidth = (say: Say): boolean => !say.spacesBetweenWords;

/** ", " or "、". */
export const commaOf = (say: Say): string => (fullWidth(say) ? "、" : ", ");

/** "; " or "；". */
export const semicolonOf = (say: Say): string => (fullWidth(say) ? "；" : "; ");

/** ". " is not wanted at the end of a line, so this is "." or "。". */
export const stopOf = (say: Say): string => (fullWidth(say) ? "。" : ".");

/** ": " or "：". */
export const colonOf = (say: Say): string => (fullWidth(say) ? "：" : ": ");

/** "a (b)" or "a（b）". */
export const withNote = (say: Say, text: string, note: string): string => (fullWidth(say) ? `${text}（${note}）` : `${text} (${note})`);

/** "a, b and c" is `say.list`; this is the plain joins a line of facts uses, "a, b, c" or "a、b、c". */
export const joinedWith = (say: Say, parts: readonly string[]): string => parts.join(commaOf(say));
