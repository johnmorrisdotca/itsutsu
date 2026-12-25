import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { isOpenPage, LANGUAGE_HEADER, type languageAddress } from "@/lib/i18n/addresses";
import { DEFAULT_LOCALE } from "@/lib/i18n/i18n.constants";

import { strangerRewrite } from "./strangerRewrite";

/**
 * HOW AN OPEN PAGE IS ANSWERED, once the gate has said yes to it.
 *
 * Its address says its language, and the page is told which in a header, so
 * that no cookie, browser header or account has a say. A stranger is sent to
 * the kept copy where there is one; anybody else to the page itself, which for
 * `/ja/games` is `/games` asked for in Japanese. Null for anything that is not
 * an open page (a file, the API, a way in), which carries on untouched.
 */
export function answerOpenPage(request: NextRequest, open: ReturnType<typeof languageAddress>): NextResponse | null {
  const path = open?.path ?? request.nextUrl.pathname;
  if (!isOpenPage(path)) return null;
  const locale = open?.locale ?? DEFAULT_LOCALE;
  const headers = new Headers(request.headers);
  headers.set(LANGUAGE_HEADER, locale);
  const kept = strangerRewrite(request, locale, path);
  if (kept === null && open === null) return NextResponse.next({ request: { headers } });
  const to = request.nextUrl.clone();
  to.pathname = kept ?? path;
  return NextResponse.rewrite(to, { request: { headers } });
}
