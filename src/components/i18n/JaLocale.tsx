"use client";

import { focusManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/i18n.types";
import { takeWords } from "@/lib/i18n/jaText";
import type { JaText } from "@/lib/i18n/jaText.types";

import { LocaleProvider } from "./LocaleProvider";

// Live queries also catch up when the window regains focus without being hidden.
if (typeof window !== "undefined") {
  focusManager.setEventListener((notify) => {
    let focusAfter = 0;
    const shown = () => {
      const now = Date.now();
      if (document.visibilityState === "hidden" || now < focusAfter) return;
      // Showing a tab and focusing its window can deliver both events.
      focusAfter = now + 5_000;
      notify();
    };
    document.addEventListener("visibilitychange", shown);
    window.addEventListener("focus", shown);
    return () => {
      document.removeEventListener("visibilitychange", shown);
      window.removeEventListener("focus", shown);
    };
  });
}

/**
 * THE ROOT OF EVERY PAGE, WHATEVER THE READER'S LANGUAGE, AND THE ONLY WAY A
 * BROWSER IS GIVEN THE JAPANESE.
 *
 * The root layout draws this for every reader, and for a reader of another
 * language than English hands it the words every page needs (`text`: the
 * sentences alone, never their back-translations) as a prop; each top folder
 * of `app` adds its own with `PageWords`; for anybody else `text` is left out. It is the
 * same component for every language ON PURPOSE. The first version drew
 * `JaLocale` for Japanese and `LocaleProvider` for the rest, and React treats a
 * different component at the same place as a different thing: choosing a
 * language in the account menu refreshes the router, the layout comes back with
 * the other component, and the whole page under it is thrown away and built
 * again, which shut the menu the reader had just used and dropped every other
 * piece of state the page was holding. One component, whose props change, is
 * the same thing updated. The words arrive with the page itself, so
 * they are here before anything under this is drawn or hydrated, and the markup
 * the browser makes is the markup the server sent: the server drew the same
 * words, registered by `jaText.server.ts`. A reader who changes language gets a
 * new layout and so new props, and nothing has to be fetched or waited for.
 *
 * It is a prop rather than an import because an import would put the Japanese in
 * the chunk the layout names, and every English reader's page would load it: a
 * client module the root layout imports is sent with every page, drawn or not
 * (`entryJSFiles`). Nothing a browser can reach imports the words
 * (`jaText.coverage.test.ts`), which is what makes an English reader's download
 * free of them. The price is the words riding in the page of a reader of
 * another language, where an English reader pays nothing;
 * `pageWords.coverage.test.ts` holds each part of the site under a limit.
 */
export function JaLocale({ locale, text, children }: { locale: Locale; text?: JaText; children: ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 3 * 60_000,
          refetchOnWindowFocus: false,
          retry: 1,
        },
        // A submitted action keeps its immediate network failure instead of replaying on reconnect.
        mutations: { networkMode: "always" },
      },
    }),
  );
  if (locale !== "en" && text !== undefined) takeWords(text, locale);
  return (
    <QueryClientProvider client={queryClient}>
      <LocaleProvider locale={locale}>{children}</LocaleProvider>
    </QueryClientProvider>
  );
}
