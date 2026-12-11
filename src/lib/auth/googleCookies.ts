import type { NextRequest, NextResponse } from "next/server";

const SECURE_PREFIX = "__Secure-";

export function isGoogleCookie(name: string): boolean {
  return name.startsWith("better-auth.") || name.startsWith(`${SECURE_PREFIX}better-auth.`);
}

/** Expire the cookies the browser actually sent, including chunked session data. */
export function clearGoogleCookies(request: NextRequest, response: NextResponse): void {
  for (const { name } of request.cookies.getAll()) {
    if (isGoogleCookie(name)) {
      response.cookies.set(name, "", { path: "/", maxAge: 0, secure: name.startsWith(SECURE_PREFIX) });
    }
  }
}
