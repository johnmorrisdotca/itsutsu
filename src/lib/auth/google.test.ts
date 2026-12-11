import { betterAuth } from "better-auth/minimal";
import { describe, expect, it, vi } from "vitest";

const origin = "https://itsutsu.example.test";

vi.stubEnv("AUTH_SECRET", "a-test-secret-long-enough-for-google-auth");
vi.stubEnv("AUTH_GOOGLE_ID", "test-google-client-id");
vi.stubEnv("AUTH_GOOGLE_SECRET", "test-google-client-secret");
vi.stubEnv("BETTER_AUTH_URL", undefined);
vi.stubEnv("NEXTAUTH_URL", origin);
const { auth } = await import("./google");
const { GET, POST } = await import("@/app/api/auth/[...all]/route");
vi.unstubAllEnvs();

function startSignIn(provider: string) {
  return POST(new Request(`${origin}/api/auth/sign-in/social`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify({ provider, callbackURL: "/api/session/google?next=%2Fgames" }),
  }));
}

describe("Google's Better Auth route", () => {
  it("starts Google from the existing origin and keeps the registered callback URI", async () => {
    const response = await startSignIn("google");
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.redirect).toBe(true);
    const authorize = new URL(body.url);
    expect(authorize.origin).toBe("https://accounts.google.com");
    expect(authorize.searchParams.get("redirect_uri")).toBe(`${origin}/api/auth/callback/google`);
    expect(authorize.searchParams.get("prompt")).toBe("select_account");
    expect(response.headers.get("set-cookie")).toContain("__Secure-better-auth.oauth_state=");
  });

  it("refuses providers other than Google", async () => {
    const response = await startSignIn("github");
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ code: "PROVIDER_NOT_FOUND" });
    expect(response.headers.has("set-cookie")).toBe(false);
  });

  it("finishes Google sign-in and reads the session on a fresh instance from cookies alone", async () => {
    if (auth === null) throw new Error("Google sign-in must be configured for this test");
    const context = await auth.$context;
    const provider = context.socialProviders.find(({ id }) => id === "google");
    if (provider === undefined) throw new Error("Google provider is missing");
    const user = { email: "player@example.test", emailVerified: true, name: "Kiko", image: "" };
    // Stand in for Google's answer to the code exchange; Better Auth still handles state and sessions.
    const exchange = vi.spyOn(provider, "validateAuthorizationCode").mockResolvedValue({ accessToken: "test-access-token" });
    const profile = vi.spyOn(provider, "getUserInfo").mockResolvedValue({ user, data: { sub: "google-id" } });
    try {
      const started = await startSignIn("google");
      const authorization = new URL((await started.json()).url);
      const query = new URLSearchParams({ code: "test-code", state: authorization.searchParams.get("state")! });
      const callback = await GET(new Request(`${origin}/api/auth/callback/google?${query}`, {
        headers: { Cookie: started.headers.getSetCookie()[0]!.split(";", 1)[0]! },
      }));
      expect(callback.status).toBe(302);
      expect(callback.headers.get("location")).toBe("/api/session/google?next=%2Fgames");

      const cookies = callback.headers.getSetCookie().map((cookie) => cookie.split(";", 1)[0]!);
      expect(cookies.some((cookie) => cookie.startsWith("__Secure-better-auth.session_token="))).toBe(true);
      expect(cookies.some((cookie) => cookie.startsWith("__Secure-better-auth.session_data="))).toBe(true);
      expect(cookies.some((cookie) => cookie.startsWith("__Secure-better-auth.account_data="))).toBe(false);
      const headers = new Headers({ Cookie: cookies.join("; "), Origin: origin });
      const fresh = betterAuth(auth.options);
      expect(await fresh.api.getSession({ headers })).toMatchObject({ user });
      const signedOut = await fresh.handler(new Request(`${origin}/api/auth/sign-out`, { method: "POST", headers }));
      expect(signedOut.status).toBe(200);
      expect(signedOut.headers.getSetCookie()).toEqual(expect.arrayContaining([
        expect.stringMatching(/__Secure-better-auth\.session_token=;.*Max-Age=0/),
        expect.stringMatching(/__Secure-better-auth\.session_data=;.*Max-Age=0/),
      ]));
    } finally {
      profile.mockRestore();
      exchange.mockRestore();
    }
  });

  it("takes a failed Google callback back to the join page", async () => {
    const response = await GET(new Request(`${origin}/api/auth/callback/google?error=access_denied`));
    expect(response.status).toBe(302);
    expect(new URL(response.headers.get("location")!, origin).pathname).toBe("/join");
  });

  it("gives Better Auth no address to sign in with when Google did not verify it", async () => {
    const mapProfile = auth?.options.socialProviders.google.mapProfileToUser;
    expect(mapProfile).toBeTypeOf("function");
    const profile = { email: "player@example.test" } as Parameters<NonNullable<typeof mapProfile>>[0];
    expect(await mapProfile?.({ ...profile, email_verified: false })).toEqual({ email: "" });
    expect(await mapProfile?.({ ...profile, email_verified: true })).toEqual({});
  });
});
