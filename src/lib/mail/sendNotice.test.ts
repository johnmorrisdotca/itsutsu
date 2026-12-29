import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AddressBook, GameBook, GameOverSummary, NoticeEvent, OutgoingMail } from "./mail.types";

/**
 * THE DOOR A GAME NOTICE LEAVES BY, tested on both sides of its switch.
 *
 * The switch is the operator's (`gameEmails` on Admin's site panel), off until
 * turned on, and a gate holds that default (`oneSender.coverage.test.ts`), so
 * the interesting half — that a notice which DOES go is counted like every
 * other email — is reached by mocking the switch. That is worth doing rather than leaving untested: the
 * whole point of the change is that when somebody turns notices on, the caps
 * are already on the path, and a promise nobody has exercised is not one.
 */

vi.mock("@/lib/prisma", () => ({ prisma: { member: { findUnique: async () => null } } }));
// The operator's switch, off as a fresh site starts; the cases that need it on say so.
vi.mock("@/lib/site/gameEmails", () => ({ gameEmailsOn: async () => false }));

const ON = { gameEmailsOn: async () => true };

const yourTurn: NoticeEvent = { kind: "your-turn", gameId: "g1", stone: "black", memberId: "m1" };

const gameOver: NoticeEvent = { kind: "game-over", gameId: "g1", winner: "black", stone: "black", memberId: "m1" };

const summary: GameOverSummary = {
  gameId: "g1",
  variant: "freestyle",
  facts: { outcome: "decided", winner: "black", reason: "line", score: null },
  names: { black: "Sakura Sample", white: "Kuro Tanaka" },
  moveCount: 31,
  startedAt: new Date("2026-09-21T10:00:00Z"),
  endedAt: new Date("2026-09-21T10:20:00Z"),
  ratingChange: null,
};

/** A game book that counts how often it was asked. */
function games(asked: string[]): GameBook {
  return {
    gameOverOf: async (gameId) => {
      asked.push(gameId);
      return summary;
    },
  };
}

/** An address book that answers without a database. */
function book(address: string | null, asked: string[] = []): AddressBook {
  return {
    addressOf: async (memberId, kind) => {
      asked.push(`${memberId}:${kind}`);
      return address;
    },
  };
}

describe("sending a game notice", () => {
  // The key a stop link is signed with; without it a notice does not go (see the case for that below).
  beforeEach(() => {
    vi.stubEnv("AUTH_SECRET", "a-test-secret-of-some-length");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("sends nothing at all while notices are switched off", async () => {
    const { sendNotice } = await import("./sendNotice");
    const transport = vi.fn(async () => ({ ok: true as const, id: "x" }));

    const outcome = await sendNotice(yourTurn, { transport, addresses: book("player@example.test") });

    expect(outcome).toEqual({ sent: false, refusal: "notices-off" });
    // Not merely unsent: nothing was read and nothing was counted either.
    expect(transport).not.toHaveBeenCalled();
  });

  it("writes to nobody when there is no address to write to", async () => {
    vi.doMock("@/lib/site/gameEmails", () => ON);
    vi.resetModules();
    const { sendNotice } = await import("./sendNotice");
    const transport = vi.fn(async () => ({ ok: true as const, id: "x" }));

    const outcome = await sendNotice(yourTurn, { transport, addresses: book(null) });

    expect(outcome).toEqual({ sent: false, refusal: "no-address" });
    expect(transport).not.toHaveBeenCalled();
    vi.doUnmock("@/lib/site/gameEmails");
    vi.resetModules();
  });

  it("holds a game offer after recent mail to the person asked", async () => {
    const { sendNotice } = await import("./sendNotice");
    const transport = vi.fn(async () => ({ ok: true as const, id: "x" }));
    const reserve = vi.fn(async () => "too-soon" as const);
    const result = await sendNotice({
      kind: "offer", memberId: "m1", gameId: "g1", variant: "reversi", opponent: "Kenji", stone: "white", rematch: false,
    }, {
      switchedOn: async () => true,
      addresses: book("player@example.test"),
      counter: { reserve },
      transport,
    });
    expect(reserve).toHaveBeenCalledWith(expect.arrayContaining([
      expect.objectContaining({ key: "member:m1:last-mail", quietMinutes: 60 }),
    ]));
    expect(result).toEqual({ sent: false, refusal: "too-soon" });
    expect(transport).not.toHaveBeenCalled();
  });

  it("goes out through the one sender, counted against the member it is for", async () => {
    vi.doMock("@/lib/site/gameEmails", () => ON);
    vi.resetModules();
    const { sendNotice } = await import("./sendNotice");

    const sent: OutgoingMail[] = [];
    const transport = async (mail: OutgoingMail) => {
      sent.push(mail);
      return { ok: true as const, id: "sent-1" };
    };
    /*
     * The counter is what makes this the SAME send as an invitation. The
     * limits it is handed name the member the notice is FOR, so the five-a-day
     * cap protects the person receiving it — there is no system sender whose
     * quota this could come out of instead.
     */
    const asked: string[] = [];
    const counter = {
      reserve: async (limits: readonly { key: string }[]) => {
        asked.push(...limits.map((limit) => limit.key));
        return null;
      },
    };

    const outcome = await sendNotice(yourTurn, { transport, counter, addresses: book("player@example.test") });

    expect(outcome).toEqual({ sent: true, id: "sent-1" });
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe("player@example.test");
    expect(sent[0].subject).toContain("your turn");
    expect(asked.some((key) => key.includes("m1")), "the notice was not counted against its own member").toBe(true);

    vi.doUnmock("@/lib/site/gameEmails");
    vi.resetModules();
  });

  it("reads a finished game for nobody while notices are off, or where there is nobody to write to", async () => {
    const { sendNotice } = await import("./sendNotice");
    const asked: string[] = [];
    await sendNotice(gameOver, { transport: vi.fn(), addresses: book("player@example.test"), games: games(asked) });
    expect(asked).toEqual([]);

    vi.doMock("@/lib/site/gameEmails", () => ON);
    vi.resetModules();
    const on = await import("./sendNotice");
    await on.sendNotice(gameOver, { transport: vi.fn(), addresses: book(null), games: games(asked) });
    expect(asked, "a game was read for an email that could not go").toEqual([]);
    vi.doUnmock("@/lib/site/gameEmails");
    vi.resetModules();
  });

  it("says the finished game in the email that does go: who won, why and how to play again", async () => {
    vi.doMock("@/lib/site/gameEmails", () => ON);
    vi.resetModules();
    const { sendNotice } = await import("./sendNotice");
    const sent: OutgoingMail[] = [];
    const transport = async (mail: OutgoingMail) => {
      sent.push(mail);
      return { ok: true as const, id: "sent-2" };
    };
    const asked: string[] = [];

    const outcome = await sendNotice(gameOver, { transport, counter: { reserve: async () => null }, addresses: book("sakura@example.test"), games: games(asked) });

    expect(outcome).toEqual({ sent: true, id: "sent-2" });
    expect(asked).toEqual(["g1"]);
    expect(sent[0].subject).toBe("You won at Gomoku against Kuro T.");
    expect(sent[0].text).toContain("You completed a winning line.");
    expect(sent[0].text).toContain("It took 31 moves in 20 minutes.");
    expect(sent[0].text).toContain("/games/gomoku/match/g1");
    expect(sent[0].text).toContain("rematch=g1");
    vi.doUnmock("@/lib/site/gameEmails");
    vi.resetModules();
  });

  /*
   * THE EMAIL IS WRITTEN IN THE LANGUAGE THE MEMBER SAVED (ENJA-12), asked of the address book once a notice is going
   * and never before, and English for a member who chose nothing or whose language cannot be read.
   */
  it("writes in the language the member saved, and in English where they saved none", async () => {
    vi.doMock("@/lib/site/gameEmails", () => ON);
    vi.resetModules();
    const { sendNotice } = await import("./sendNotice");
    const run = async (language: "ja" | "en" | null) => {
      const sent: OutgoingMail[] = [];
      const addresses: AddressBook = { ...book("sakura@example.test"), languageOf: async () => language };
      await sendNotice(gameOver, {
        transport: async (mail) => (sent.push(mail), { ok: true as const, id: "x" }),
        counter: { reserve: async () => null },
        addresses,
        games: games([]),
      });
      return sent[0]!;
    };
    expect((await run("ja")).subject).toBe("五目並べでKuro T.さんに勝ちました");
    expect((await run("ja")).text).toContain("対局中のページ：");
    expect((await run("en")).subject).toBe("You won at Gomoku against Kuro T.");
    expect((await run(null)).subject).toBe("You won at Gomoku against Kuro T.");
    vi.doUnmock("@/lib/site/gameEmails");
    vi.resetModules();
  });

  it("asks for no language where nothing is going to be sent, and reads a book with no languages as English", async () => {
    vi.doMock("@/lib/site/gameEmails", () => ON);
    vi.resetModules();
    const { sendNotice } = await import("./sendNotice");
    const asked: string[] = [];
    const quiet: AddressBook = { addressOf: async () => null, languageOf: async (id) => (asked.push(id), "ja") };
    await sendNotice(yourTurn, { transport: vi.fn(), addresses: quiet });
    expect(asked, "a language was read for an email that could not go").toEqual([]);
    vi.doUnmock("@/lib/site/gameEmails");
    vi.resetModules();
  });

  it("says how to stop it, in its footer and in the headers a mail program offers, for that member and that kind", async () => {
    vi.doMock("@/lib/site/gameEmails", () => ON);
    vi.resetModules();
    const { sendNotice } = await import("./sendNotice");
    const { verifyStopToken } = await import("./mailStop");
    const sent: OutgoingMail[] = [];
    const transport = async (mail: OutgoingMail) => {
      sent.push(mail);
      return { ok: true as const, id: "sent-3" };
    };
    const asked: string[] = [];

    await sendNotice(yourTurn, { transport, counter: { reserve: async () => null }, addresses: book("player@example.test", asked) });

    // The address book was asked about this kind of email, not email in general.
    expect(asked).toEqual(["m1:your-turn"]);
    const link = sent[0].text.match(/https:\/\/itsutsu\.com\/stop\/(\S+)/);
    expect(link, "no stop link in the footer").not.toBeNull();
    expect(await verifyStopToken(link![1])).toMatchObject({ member: "m1", mail: "your-turn" });
    expect(sent[0].headers?.["List-Unsubscribe"]).toBe(`<https://itsutsu.com/api/mail/stop?token=${link![1]}>`);
    expect(sent[0].headers?.["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    vi.doUnmock("@/lib/site/gameEmails");
    vi.resetModules();
  });

  it("does not go at all when it cannot be given a way out", async () => {
    vi.stubEnv("AUTH_SECRET", "");
    vi.doMock("@/lib/site/gameEmails", () => ON);
    vi.resetModules();
    const { sendNotice } = await import("./sendNotice");
    const transport = vi.fn(async () => ({ ok: true as const, id: "x" }));

    const outcome = await sendNotice(yourTurn, { transport, counter: { reserve: async () => null }, addresses: book("player@example.test") });

    expect(outcome).toEqual({ sent: false, refusal: "no-stop-link" });
    expect(transport).not.toHaveBeenCalled();
    vi.doUnmock("@/lib/site/gameEmails");
    vi.resetModules();
  });

  it("reads a game once for both of its seats", async () => {
    const { gameBookOnce } = await import("./gameOverSummary");
    const asked: string[] = [];
    const once = gameBookOnce(async (gameId) => {
      asked.push(gameId);
      return summary;
    });
    const [black, white] = await Promise.all([once.gameOverOf("g1"), once.gameOverOf("g1")]);
    expect(black).toBe(white);
    expect(asked).toEqual(["g1"]);
  });

  it("is refused by a full cap exactly as an invitation would be", async () => {
    vi.doMock("@/lib/site/gameEmails", () => ON);
    vi.resetModules();
    const { sendNotice } = await import("./sendNotice");
    const transport = vi.fn(async () => ({ ok: true as const, id: "x" }));

    const outcome = await sendNotice(yourTurn, {
      transport,
      counter: { reserve: async () => "site-day-cap" as const },
      addresses: book("player@example.test"),
    });

    expect(outcome).toEqual({ sent: false, refusal: "site-day-cap" });
    expect(transport).not.toHaveBeenCalled();
    vi.doUnmock("@/lib/site/gameEmails");
    vi.resetModules();
  });
});
