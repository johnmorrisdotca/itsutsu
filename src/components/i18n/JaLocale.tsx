"use client";

import { focusManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/i18n.types";
import type { PageText } from "@/lib/i18n/pageWords.types";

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

/** Keep the same root when the language changes so the reader's open controls keep their state. */
export function JaLocale({ locale, text, children }: { locale: Locale; text: PageText; children: ReactNode }) {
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
  return (
    <QueryClientProvider client={queryClient}>
      <LocaleProvider locale={locale} text={text}>{children}</LocaleProvider>
    </QueryClientProvider>
  );
}
