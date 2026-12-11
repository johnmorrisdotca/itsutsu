import "server-only";

import { betterAuth } from "better-auth/minimal";
import { nextCookies } from "better-auth/next-js";

import { foldEmail } from "./foldEmail";
import { FRESH_SIGN_IN_MINUTES } from "./removeAccountRules";

/**
 * Google sign-in: the front door.
 *
 * Google proves an address; it does not decide who is let in. Any verified
 * account may complete the sign-in here, and /api/session/google then asks
 * the only question that matters — is this address the operator, or a member
 * who was once invited? — before it issues the cookie the gate reads. So a
 * stranger with a Google account gets as far as the door and a request for
 * an invite code, and no further.
 *
 * An invite code alone still works, for a phone with no account on it.
 *
 * The env names mirror the sibling projects, with the same fallbacks, so a
 * secret can be copied between them without being renamed.
 */
function firstEnv(names: string[]): string | null {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) return value;
  }
  return null;
}

const clientId = firstEnv(["AUTH_GOOGLE_ID", "GOOGLE_CLIENT_ID"]);
const clientSecret = firstEnv(["AUTH_GOOGLE_SECRET", "GOOGLE_CLIENT_SECRET"]);
const secret = firstEnv(["AUTH_SECRET"]);
const baseURL = firstEnv(["BETTER_AUTH_URL", "NEXTAUTH_URL"]);
const GOOGLE_SESSION_SECONDS = 30 * 24 * 60 * 60;

export const auth = clientId && clientSecret && secret
  ? betterAuth({
      secret,
      baseURL: baseURL ?? undefined,
      socialProviders: {
        google: {
          clientId,
          clientSecret,
          prompt: "select_account",
          disableIdTokenSignIn: true,
          // Better Auth refuses a profile without an address before making a session.
          mapProfileToUser: (profile) => profile.email_verified === true ? {} : { email: "" },
        },
      },
      session: {
        expiresIn: GOOGLE_SESSION_SECONDS,
        cookieCache: {
          enabled: true,
          strategy: "jwe",
          maxAge: GOOGLE_SESSION_SECONDS,
          refreshCache: true,
        },
      },
      account: { storeStateStrategy: "cookie", storeAccountCookie: false },
      onAPIError: { errorURL: "/join" },
      telemetry: { enabled: false },
      plugins: [nextCookies()],
    })
  : null;

/** False when no credentials are set, so the UI can hide a button that cannot work. */
export function isGoogleAuthConfigured(): boolean {
  return auth !== null;
}

export async function getGoogleSession(headers: Headers) {
  return auth === null ? null : auth.api.getSession({ headers });
}

/** An unverified Google address proves nothing about who holds it. */
export function verifiedGoogleEmail(user?: { email: string; emailVerified: boolean }): string | null {
  return user?.emailVerified === true && user.email.trim() !== "" ? foldEmail(user.email) : null;
}

/** Removal needs a recent Google sign-in for this address, even if the site cookie was just issued. */
export async function hasFreshGoogleSignIn(email: string, headers: Headers): Promise<boolean> {
  const google = await getGoogleSession(headers);
  if (google === null || verifiedGoogleEmail(google.user) !== foldEmail(email)) return false;
  const age = Date.now() - google.session.createdAt.getTime();
  return age >= 0 && age <= FRESH_SIGN_IN_MINUTES * 60_000;
}
