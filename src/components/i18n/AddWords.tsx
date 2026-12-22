"use client";

import type { ReactNode } from "react";

import { takeWords } from "@/lib/i18n/jaText";
import type { Locale } from "@/lib/i18n/i18n.types";
import type { JaText } from "@/lib/i18n/jaText.types";

/**
 * Takes the words as it is drawn, so they are held before anything under it is drawn or hydrated. Drawn for English
 * too, with no words: a component that appears only for another language would rebuild the page as one is chosen.
 */
export function AddWords({ locale, text, children }: { locale: Locale; text?: JaText; children: ReactNode }) {
  if (locale !== "en" && text !== undefined) takeWords(text, locale);
  return children;
}
