import { beforeEach, describe, expect, it, vi } from "vitest";

const member = {
  email: "new@example.test",
  emailNotify: true,
  ageBand: "18_plus",
  preferences: { "mail.offer": "off", "mail.yourTurn": "on" },
};
const take = vi.fn<() => Promise<unknown[]>>();
const sendNotice = vi.fn();
const gameEmailsOn = vi.fn(async () => true);
const fetchMyGames = vi.fn(async () => ({
  groups: {
    offered: [{ game: { id: "offer", variant: "reversi" } }],
    yourMove: [{ game: { id: "turn", variant: "freestyle" } }],
    unstarted: [
      { game: { id: "first", variant: "reversi" }, seat: "black", toPlay: "black" },
      { game: { id: "later", variant: "reversi" }, seat: "white", toPlay: "black" },
    ],
    theirMove: [{ game: { id: "theirs", variant: "freestyle" } }],
  },
}));

vi.mock("@/lib/prisma", () => ({ prisma: { $queryRaw: take } }));
vi.mock("@/lib/history/myGames", () => ({ fetchMyGames }));
vi.mock("@/lib/site/gameEmails", () => ({ gameEmailsOn }));
vi.mock("./sendNotice", () => ({ sendNotice }));

const { sendWelcome, welcomePending } = await import("./sendWelcome");

beforeEach(() => {
  vi.clearAllMocks();
  take.mockReset().mockResolvedValue([]);
  sendNotice.mockReset().mockResolvedValue({ sent: true, id: "sent-1" });
});

describe("the first name save after joining", () => {
  it("looks only for the invitation marker on the account", () => {
    expect(welcomePending(null)).toBe(false);
    expect(welcomePending({ "mail.welcome": "on" })).toBe(false);
    expect(welcomePending({ welcomePending: true })).toBe(true);
  });

  it("sends once for two saves and lists only the games waiting on this member", async () => {
    take.mockResolvedValueOnce([member]);
    await Promise.all([sendWelcome("m"), sendWelcome("m")]);
    expect(fetchMyGames).toHaveBeenCalledTimes(1);
    expect(fetchMyGames).toHaveBeenCalledWith(new Map(), "m");
    expect(sendNotice).toHaveBeenCalledTimes(1);
    expect(sendNotice).toHaveBeenCalledWith({
      kind: "welcome",
      memberId: "m",
      choices: { "your-turn": true, "game-over": true, offer: false, welcome: true },
      waiting: [
        { id: "offer", variant: "reversi" },
        { id: "turn", variant: "freestyle" },
        { id: "first", variant: "reversi" },
      ],
    }, expect.anything());
  });

  it("skips the queue and the email for a child, either opt-out or the site's switch", async () => {
    take.mockResolvedValueOnce([{ ...member, ageBand: "under_13" }]);
    take.mockResolvedValueOnce([{ ...member, emailNotify: false }]);
    take.mockResolvedValueOnce([{ ...member, preferences: { ...member.preferences, "mail.welcome": "off" } }]);
    take.mockResolvedValueOnce([member]);
    gameEmailsOn.mockResolvedValueOnce(false);
    for (const id of ["child", "all", "welcome", "site"]) await sendWelcome(id);
    expect(fetchMyGames).not.toHaveBeenCalled();
    expect(sendNotice).not.toHaveBeenCalled();
  });

  it("does not try again on a later rename if delivery failed", async () => {
    take.mockResolvedValueOnce([member]);
    sendNotice.mockRejectedValueOnce(new Error("unavailable"));
    await expect(sendWelcome("m")).rejects.toThrow("unavailable");
    await sendWelcome("m");
    expect(sendNotice).toHaveBeenCalledTimes(1);
  });
});
