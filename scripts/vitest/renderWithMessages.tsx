import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { messageTree } from "@/lib/i18n/messageFiles";
import type { Locale } from "@/lib/i18n/i18n.types";

/** Render a component in the same language context as a page. */
export function renderWithMessages(child: ReactNode, locale: Locale = "en") {
  return renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={messageTree(locale)} timeZone="UTC">
      {child}
    </NextIntlClientProvider>,
  );
}
