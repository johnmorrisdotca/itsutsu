import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { expiryInDays, PLAYER_SESSION_DAYS, SESSION_COOKIE } from "@/lib/auth/session";

const email = "member@example.test";
const name = "Kiko";
const now = Date.UTC(2026, 11, 11, 10);
const getSession = vi.fn();
const currentMemberRow = vi.fn();
const removeMember = vi.fn(async () => ({}));

vi.mock("better-auth/minimal", () => ({ betterAuth: () => ({ api: { getSession } }) }));
vi.mock("@/lib/api/rateLimit", () => ({ overLimit: () => null }));
vi.mock("@/lib/auth/currentSession", () => ({
  // A newly issued site session, for a member who originally signed in with only an invite.
  currentSession: async () => ({ kind: "player", memberId: "m-member", exp: expiryInDays(PLAYER_SESSION_DAYS) }),
  currentMemberRow: () => currentMemberRow(),
}));
vi.mock("@/lib/auth/removeMember", () => ({ removeMember }));

vi.stubEnv("AUTH_SECRET", "a-test-secret-long-enough-for-google-auth");
vi.stubEnv("AUTH_GOOGLE_ID", "test-google-client-id");
vi.stubEnv("AUTH_GOOGLE_SECRET", "test-google-client-secret");
const { POST } = await import("./route");
vi.unstubAllEnvs();

beforeEach(() => {
  vi.clearAllMocks();
  currentMemberRow.mockReturnValue({ id: "m-member", name, email });
  getSession.mockResolvedValue(null);
});

function googleProof(minutesAgo: number, address = email, emailVerified = true) {
  return {
    user: { email: address, emailVerified },
    session: { createdAt: new Date(now - minutesAgo * 60_000), updatedAt: new Date(now) },
  };
}

function askToRemove() {
  return POST(new NextRequest("https://itsutsu.com/api/me/remove", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: "__Secure-better-auth.session_data=x" },
    body: JSON.stringify({ confirm: name, blankSeats: true }),
  }));
}

describe("Google proof for account removal", () => {
  it.each([
    ["missing", null],
    ["older than ten minutes, even if refreshed", googleProof(11)],
    ["for another member", googleProof(1, "other@example.test")],
    ["unverified", googleProof(1, email, false)],
    ["dated in the future", googleProof(-1)],
  ])("refuses proof that is %s", async (_, proof) => {
    const clock = vi.spyOn(Date, "now").mockReturnValue(now);
    try {
      getSession.mockResolvedValue(proof);
      const response = await askToRemove();
      expect(response.status).toBe(409);
      expect(await response.json()).toMatchObject({ code: "err.remove.signInAgain" });
      expect(removeMember).not.toHaveBeenCalled();
    } finally {
      clock.mockRestore();
    }
  });

  it("accepts a recent, verified Google sign-in for the member's address", async () => {
    const clock = vi.spyOn(Date, "now").mockReturnValue(now);
    try {
      getSession.mockResolvedValue(googleProof(10, email.toUpperCase()));
      const response = await askToRemove();
      expect(response.status).toBe(200);
      expect(removeMember).toHaveBeenCalledWith("m-member", { blankSeats: true });
      expect(response.cookies.get(SESSION_COOKIE)?.maxAge).toBe(0);
      expect(response.cookies.get("__Secure-better-auth.session_data")?.maxAge).toBe(0);
    } finally {
      clock.mockRestore();
    }
  });

  it("still lets a member without an address remove their account", async () => {
    currentMemberRow.mockReturnValue({ id: "m-member", name, email: null });
    expect((await askToRemove()).status).toBe(200);
    expect(getSession).not.toHaveBeenCalled();
    expect(removeMember).toHaveBeenCalledWith("m-member", { blankSeats: true });
  });
});
