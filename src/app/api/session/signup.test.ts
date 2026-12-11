import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { expiryInDays, PLAYER_SESSION_DAYS, SESSION_COOKIE, signSession, verifySession } from "@/lib/auth/session";

/**
 * The two doors a stranger can become a member through, and the one question
 * both of them ask.
 *
 * ONE FILE FOR BOTH, deliberately, against the usual rule of a test beside its
 * source. The property worth protecting is not what either route does on its
 * own — it is that they AGREE: a mode that admitted somebody at one door and
 * turned them away at the other would be a mode the panel could not describe
 * and nobody could reason about. Two files cannot assert a relationship between
 * two routes; this one can, and the last block does.
 *
 * Google is mocked because the identity is the one thing a test cannot make for
 * real: Better Auth reads cookies a live OAuth round trip sets. That is
 * also why this is here rather than in the browser suite — the branch these
 * cover is unreachable from a spec, so covering it anywhere else would be
 * covering it nowhere. What a browser CAN drive is the panel and the door's
 * copy, and `e2e/site-settings.spec.ts` drives those.
 */

const googleUser = { email: "stranger@example.com", name: "A Stranger", image: "", emailVerified: true };
let signedInWithGoogle: typeof googleUser | null = googleUser;
let existingMember: { email: string; name: string; picture: string; id?: string } | null = null;
let mode = "invite-only";
let banned = false;

const admitMember = vi.fn(async (input: { email: string; name: string }) => ({
  id: existingMember?.id ?? "m-member",
  email: input.email,
  name: input.name,
  picture: "",
  created: existingMember === null,
}));

vi.mock("@/lib/auth/google", async (original) => ({
  ...await original<typeof import("@/lib/auth/google")>(),
  getGoogleSession: async () =>
    signedInWithGoogle === null ? null : { user: signedInWithGoogle },
}));
vi.mock("@/lib/api/rateLimit", () => ({
  overLimit: () => null,
  RATE_LIMITS: { read: {}, redeemCode: {}, adminSignIn: {} },
}));
vi.mock("@/lib/auth/members", () => ({
  findMember: async () => existingMember,
  admitMember: (input: { email: string; name: string }) => admitMember(input),
  foldEmail: (email: string) => email.toLowerCase(),
  isBanned: async () => banned,
  touchMember: async () => ({ banned: false }),
}));
vi.mock("@/lib/site/siteStore", () => ({ registrationMode: async () => mode }));
const redeemInviteCode = vi.fn(async () => ({ ok: true, code: "hoshi-kuma-nami" }));
vi.mock("@/lib/invite/inviteStore", () => ({ redeemInviteCode: () => redeemInviteCode() }));
/*
 * The account a code makes for somebody with no Google identity — no address,
 * a placeholder name to change on the welcome. Faked, like `admitMember` above,
 * because the question here is WHETHER a door makes a member, not how the row
 * is written.
 */
const admitInviteMember = vi.fn(async () => ({ id: "m-guest", name: "Guest ABCD" }));
const attachAddress = vi.fn<(id: string, email: string) => Promise<boolean>>(async () => false);
vi.mock("@/lib/auth/inviteMember", () => ({
  admitInviteMember: () => admitInviteMember(),
  attachAddress: (id: string, email: string) => attachAddress(id, email),
  legacyInviteMemberId: async () => "m-legacy",
}));

const { GET: googleDoor } = await import("./google/route");
const { DELETE: signOut, POST: codeDoor } = await import("./route");

beforeEach(() => {
  process.env.AUTH_SECRET = "a-secret-long-enough-to-be-accepted";
  process.env.ADMIN_EMAILS = "operator@itsutsu.com";
  signedInWithGoogle = googleUser;
  existingMember = null;
  mode = "invite-only";
  banned = false;
  vi.clearAllMocks();
});

/** A completed Google sign-in arriving at the callback with nothing else. */
function googleReturning(cookie?: string): Request {
  return new Request("https://itsutsu.com/api/session/google?next=/games", {
    headers: cookie === undefined ? undefined : { cookie },
  });
}

describe("Google identity at both doors", () => {
  it.each(["unverified", "banned"])("refuses a %s address before issuing a session or spending a code", async (reason) => {
    mode = "open";
    if (reason === "unverified") signedInWithGoogle = { ...googleUser, emailVerified: false };
    else banned = true;

    const google = await googleDoor(googleReturning());
    const invite = await codeDoor(codePresented());
    expect(new URL(google.headers.get("location")!).pathname).toBe("/join");
    expect(google.cookies.has(SESSION_COOKIE)).toBe(false);
    expect(invite.status).toBe(401);
    expect(invite.cookies.has(SESSION_COOKIE)).toBe(false);
    expect(redeemInviteCode).not.toHaveBeenCalled();
    expect(admitMember).not.toHaveBeenCalled();
    expect(admitInviteMember).not.toHaveBeenCalled();
  });

  it("exchanges a verified operator identity for the site's admin session", async () => {
    signedInWithGoogle = { ...googleUser, email: "operator@itsutsu.com" };
    mode = "closed";
    const response = await googleDoor(googleReturning());
    expect(await verifySession(response.cookies.get(SESSION_COOKIE)?.value)).toMatchObject({
      kind: "admin", email: signedInWithGoogle.email, memberId: "m-member",
    });
  });

  it("attaches a verified address to the member already signed in with an invite", async () => {
    const cookie = await signSession({ kind: "player", memberId: "m-guest", exp: expiryInDays(PLAYER_SESSION_DAYS) });
    attachAddress.mockImplementationOnce(async () => {
      existingMember = { email: googleUser.email, name: "Guest ABCD", picture: "", id: "m-guest" };
      return true;
    });
    const response = await googleDoor(googleReturning(`${SESSION_COOKIE}=${cookie}`));
    expect(attachAddress).toHaveBeenCalledWith("m-guest", googleUser.email);
    expect(response.headers.get("location")).toBe("https://itsutsu.com/games");
    expect(await verifySession(response.cookies.get(SESSION_COOKIE)?.value)).toMatchObject({
      kind: "player", email: googleUser.email, memberId: "m-guest",
    });
  });
});

it("signs out of the site and Google, including secure and chunked cookies", async () => {
  const names = ["better-auth.session_token", "__Secure-better-auth.session_data.0", "__Secure-better-auth.oauth_state"];
  const response = await signOut(new NextRequest("https://itsutsu.com/api/session", {
    method: "DELETE",
    headers: { cookie: [...names, SESSION_COOKIE, "lang"].map((name) => `${name}=x`).join("; ") },
  }));
  expect(response.status).toBe(204);
  for (const name of [...names, SESSION_COOKIE]) expect(response.cookies.get(name)?.maxAge).toBe(0);
  expect(response.cookies.has("lang")).toBe(false);
  expect(response.cookies.get(names[1]!)?.secure).toBe(true);
});

/** A three-word code presented while a Google identity waits at the door. */
function codePresented(): Request {
  return new Request("https://itsutsu.com/api/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "invite", code: "hoshi-kuma-nami" }),
  });
}

describe("a stranger arriving with Google and no code", () => {
  it("is sent back to the door under invite-only, and no member is made", async () => {
    mode = "invite-only";
    const response = await googleDoor(googleReturning());
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/join");
    expect(admitMember).not.toHaveBeenCalled();
  });

  /*
   * The whole of what John asked for: "allow the site to open up to be
   * self-registered without an invite code".
   */
  it("becomes a member when the door is open, with no code at all", async () => {
    mode = "open";
    const response = await googleDoor(googleReturning());
    expect(admitMember).toHaveBeenCalledWith(
      expect.objectContaining({ email: googleUser.email }),
    );
    expect(response.status).toBe(307);
    // Straight to choosing the name other players will see, which is what the
    // first visit has always done for a member the invite code just made.
    expect(response.headers.get("location")).toContain("/me?welcome=1");
    expect(response.headers.get("set-cookie")).toContain("itsutsu_session=");
  });

  it("is turned away when the door is closed, and no member is made", async () => {
    mode = "closed";
    const response = await googleDoor(googleReturning());
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/join");
    expect(admitMember).not.toHaveBeenCalled();
  });
});

describe("a stranger arriving with a code", () => {
  it("becomes a member under invite-only, which is what the code is for", async () => {
    mode = "invite-only";
    const response = await codeDoor(codePresented());
    expect(response.status).toBe(200);
    expect(admitMember).toHaveBeenCalledWith(
      expect.objectContaining({ email: googleUser.email, invitedWith: "hoshi-kuma-nami" }),
    );
  });

  it("becomes a member when the door is open, since a code is more than enough", async () => {
    mode = "open";
    const response = await codeDoor(codePresented());
    expect(response.status).toBe(200);
    expect(admitMember).toHaveBeenCalled();
  });

  /*
   * The case that makes "nobody new" mean what the panel says it means. A mode
   * that let last week's code still make members would not be the mode the
   * panel is describing, and the operator would have shut a door that was still
   * open.
   */
  it("is refused when the door is closed, even holding a valid code", async () => {
    mode = "closed";
    const response = await codeDoor(codePresented());
    expect(response.status).toBe(401);
    expect(admitMember).not.toHaveBeenCalled();
  });

  /*
   * A browser redeeming a code with no Google identity behind it USED to make no
   * member row — a pass for this browser and nothing more — and so it was let in
   * under every mode, closed included. John chose to give those players a full
   * account, so the code makes a member now: an account with no address.
   *
   * Which makes it the same question the Google branch above asks, and it gets
   * the same answer. `closed` means nobody new, and a code that still made members
   * under it would be a door the panel says is shut and is not. So a code with no
   * Google account makes a member under invite-only and open, and nothing under
   * closed — refused before the code is spent.
   */
  it("makes a member of a browser with no Google account on a code, except when the door is closed", async () => {
    signedInWithGoogle = null;
    for (const each of ["invite-only", "open"]) {
      mode = each;
      admitInviteMember.mockClear();
      const response = await codeDoor(codePresented());
      expect(response.status, `a codeholder with no Google account, under ${each}`).toBe(200);
      expect(await response.json(), "they are sent to choose a name").toMatchObject({ welcome: true });
      expect(admitInviteMember, `${each} makes the account`).toHaveBeenCalled();
      expect(admitMember).not.toHaveBeenCalled();
    }

    mode = "closed";
    admitInviteMember.mockClear();
    const refused = await codeDoor(codePresented());
    expect(refused.status, "a code makes nobody new while the door is closed").toBe(401);
    expect(admitInviteMember).not.toHaveBeenCalled();
  });
});

/**
 * NOBODY ALREADY IN IS EVER AFFECTED. This is the near-miss UmaKuma's backlog
 * records, asserted rather than asserted-in-a-comment: a lockdown setting that
 * shuts out the people who already hold accounts is the one way this feature
 * can do real damage, and `closed` is the mode that would do it.
 */
describe("a member who is already in", () => {
  beforeEach(() => {
    existingMember = { email: googleUser.email, name: "A Member", picture: "" };
  });

  it("signs in with Google under every mode, closed included", async () => {
    for (const each of ["invite-only", "open", "closed"]) {
      mode = each;
      admitMember.mockClear();
      const response = await googleDoor(googleReturning());
      expect(response.status, `signing in under ${each}`).toBe(307);
      expect(response.headers.get("location"), `signing in under ${each}`).toContain("/games");
      expect(response.headers.get("set-cookie")).toContain("itsutsu_session=");
      expect(admitMember, `${each} must still refresh the row`).toHaveBeenCalled();
    }
  });

  it("is not asked to choose a name again, whatever the mode", async () => {
    mode = "open";
    const response = await googleDoor(googleReturning());
    expect(response.headers.get("location")).not.toContain("welcome=1");
  });
});

/**
 * The relationship the two doors have to keep, which is the reason both are in
 * one file. Written as a table so a fourth mode cannot be added to the registry
 * with the two doors disagreeing about it.
 */
describe("the two doors agree about every mode", () => {
  const expected: Record<string, { withCode: boolean; without: boolean }> = {
    "invite-only": { withCode: true, without: false },
    open: { withCode: true, without: true },
    closed: { withCode: false, without: false },
  };

  it("admits exactly who mayJoin says, at both doors", async () => {
    for (const [each, answer] of Object.entries(expected)) {
      mode = each;

      admitMember.mockClear();
      signedInWithGoogle = googleUser;
      await googleDoor(googleReturning());
      expect(
        admitMember.mock.calls.length > 0,
        `${each}: Google with no code should ${answer.without ? "admit" : "refuse"}`,
      ).toBe(answer.without);

      admitMember.mockClear();
      await codeDoor(codePresented());
      expect(
        admitMember.mock.calls.length > 0,
        `${each}: a code should ${answer.withCode ? "admit" : "refuse"}`,
      ).toBe(answer.withCode);
    }
  });

  it("covers every mode the registry offers, so a new one cannot arrive untested", async () => {
    const { REGISTRATION_MODES } = await import("@/lib/site/site.constants");
    expect(Object.keys(expected).sort()).toEqual([...REGISTRATION_MODES].sort());
  });
});
