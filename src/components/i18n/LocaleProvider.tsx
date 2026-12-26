"use client";

import { NextIntlClientProvider, useLocale, useMessages, useTranslations } from "next-intl";
import { useMemo, type ReactNode } from "react";

import { withFormats } from "@/lib/i18n/formats";
import type { Locale } from "@/lib/i18n/i18n.types";
import { takeWords } from "@/lib/i18n/jaText";
import { registerPageMessages } from "@/lib/i18n/messageRegistry";
import { mergeInto } from "@/lib/i18n/messageTree";
import type { MessageTree } from "@/lib/i18n/messages.types";
import type { PageText } from "@/lib/i18n/pageWords.types";

export { useLocale };

/** Shared game helpers take the same translator and data formatters on both sides of the page. */
export function usePageTranslations() {
  const t = useTranslations();
  const locale = useLocale();
  return useMemo(() => withFormats(t, locale), [t, locale]);
}

/** Each section adds its own messages to its parent's without changing the parent's context. */
export function LocaleProvider({ locale, text, children }: { locale: Locale; text: PageText; children: ReactNode }) {
  if (locale !== "en" && text.copy) takeWords(text.copy, locale);
  registerPageMessages(locale, text);
  return (
    <NextIntlClientProvider locale={locale} messages={text.messages} timeZone="UTC">
      {children}
    </NextIntlClientProvider>
  );
}

export function AddWords({ locale, text, children }: { locale: Locale; text: PageText; children: ReactNode }) {
  const parent = useMessages();
  const messages = useMemo(() => mergeInto(structuredClone(parent) as MessageTree, text.messages), [parent, text.messages]);
  return <LocaleProvider locale={locale} text={{ ...text, messages }}>{children}</LocaleProvider>;
}
