"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";

import { useLocale } from "@/components/i18n/LocaleProvider";
import { addressFor } from "@/lib/i18n/addresses";

/**
 * THE SITE'S LINK: Next's, with prefetching OFF unless a link asks for it.
 *
 * A production page prefetches every `<Link>` that scrolls into view, and
 * every page here is dynamic, so each prefetch is a request to the server —
 * through the gate (`proxy.ts`) and a function — for a route tree nobody may
 * ever open. The header and footer alone are about twenty links, so every
 * page view on the live site paid for about twenty requests whether or not
 * anybody clicked (found 2026-09-26 when the browser suite moved to the
 * production build and counted them). The owner's rule: no server work nobody
 * asked for. A click still navigates on the client; it asks the server then,
 * once, for the page that was chosen.
 *
 * Every file imports this rather than `next/link` (an ESLint rule refuses the
 * direct import), so a new link cannot bring prefetching back by default. A
 * link that is worth it passes `prefetch` itself, and says why beside it.
 *
 * IT ALSO GIVES AN OPEN PAGE'S ADDRESS THE READER'S LANGUAGE (`addressFor`), so
 * a link is written plain and leads a reader of Japanese to `/ja/…`.
 */
export default function Link({ prefetch = false, href, ...rest }: ComponentProps<typeof NextLink>) {
  const locale = useLocale();
  return <NextLink prefetch={prefetch} href={typeof href === "string" ? addressFor(locale, href) : href} {...rest} />;
}

/** For an address followed in code rather than drawn as a link: `addressFor` in the reader's language. */
export function useLocalePath(): (href: string) => string {
  const locale = useLocale();
  return (href) => addressFor(locale, href);
}
