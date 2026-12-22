import type { ReactNode } from "react";

import { currentLocale } from "@/lib/i18n/currentLocale";
import { pageWords } from "@/lib/i18n/pageWords";

import { AddWords } from "./AddWords";

/** The words one top folder of `app` needs on top of every page's, for a reader of another language than English. */
export async function PageWords({ section, children }: { section: string; children: ReactNode }) {
  const locale = await currentLocale();
  return (
    <AddWords locale={locale} text={locale === "en" ? undefined : pageWords(locale, section)}>
      {children}
    </AddWords>
  );
}

/** A page under a folder whose pages ask for very different words adds its own, rather than its folder's layout. */
export function withWords<P extends object>(section: string, Page: (props: P) => ReactNode | Promise<ReactNode>) {
  return function PageWithWords(props: P) {
    return (
      <PageWords section={section}>
        <Page {...props} />
      </PageWords>
    );
  };
}
