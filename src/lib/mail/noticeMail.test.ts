import { describe, expect, it } from "vitest";

import type { GameOverSummary, NoticeEvent } from "./mail.types";
import { gameOverWords, lengthWords, noticeMail } from "./noticeMail";

/**
 * THE EMAIL A FINISHED GAME SENDS, one to each person who sat at it: who won
 * and why, how long it took, the final position and a way to play again.
 */

const DAY = 24 * 60 * 60 * 1000;
const start = new Date("2026-09-21T10:00:00Z");

const reversi: GameOverSummary = {
  gameId: "k3m9-p2qx",
  variant: "reversi",
  facts: { outcome: "decided", winner: "black", reason: "count", score: { kind: "discs", black: 38, white: 26 } },
  names: { black: "Sakura Sample", white: "Kuro Tanaka" },
  moveCount: 60,
  startedAt: start,
  endedAt: new Date(start.getTime() + 2 * DAY),
  ratingChange: { black: 12, white: -12 },
};

const STOP = "https://itsutsu.com/stop/t0k3n";

const over = (stone: "black" | "white"): NoticeEvent => ({ kind: "game-over", gameId: "k3m9-p2qx", winner: "black", stone, memberId: `m-${stone}` });

describe("the email a finished game sends", () => {
  it("tells the winner they won, why, the score, how long it took and what it did to their rating", () => {
    const { subject, text } = gameOverWords(reversi, "black");
    expect(subject).toBe("You won at Reversi against Kuro T.");
    expect(text).toContain("You won your game of Reversi against Kuro T.");
    // The result card's own sentence, said to the person it is about.
    expect(text).toContain("You had more discs at the end.");
    expect(text).toContain("Discs: Black 38 · White 26");
    expect(text).toContain("It took 60 moves over 2 days.");
    expect(text).toContain("Your rating went up 12.");
  });

  it("tells the other seat the same game from their side", () => {
    const { subject, text } = gameOverWords(reversi, "white");
    expect(subject).toBe("Sakura S. won your game of Reversi");
    expect(text).toContain("You lost your game of Reversi to Sakura S.");
    expect(text).toContain("Sakura S. had more discs at the end.");
    expect(text).toContain("Your rating went down 12.");
  });

  it("says a draw is a draw, with the board's own reason and no rating line where nothing moved", () => {
    const drawn: GameOverSummary = { ...reversi, facts: { outcome: "decided", winner: null, reason: "boardFull", score: null }, ratingChange: null };
    const { subject, text } = gameOverWords(drawn, "white");
    expect(subject).toBe("Your game of Reversi with Sakura S. was a draw");
    expect(text).toContain("The board filled with nobody winning.");
    expect(text).not.toContain("rating");
    expect(text).not.toContain("Discs");
  });

  it("links to the final position and to playing again, both on the site", () => {
    const { text } = gameOverWords(reversi, "black");
    expect(text).toContain("The final position:\nhttps://itsutsu.com/games/reversi/match/k3m9-p2qx");
    // The result card's rematch: the set-up screen, filled in from this game.
    expect(text).toContain("Play again:\nhttps://itsutsu.com/games/new?rematch=k3m9-p2qx");
  });

  it("carries the footer and the way to the reader's games, like every notice", () => {
    const mail = noticeMail(over("black"), "sakura@example.test", reversi, STOP);
    expect(mail.to).toBe("sakura@example.test");
    expect(mail.subject).toBe("You won at Reversi against Kuro T.");
    expect(mail.text).toContain("Your games:\nhttps://itsutsu.com/play");
    expect(mail.text).toContain("hello@itsutsu.com");
  });

  it("says how to stop getting it, naming the kind it is, in every notice", () => {
    const over_ = noticeMail(over("black"), "sakura@example.test", reversi, STOP);
    expect(over_.text).toContain("To stop emails telling you a game of yours has finished, or any email from Itsutsu:\nhttps://itsutsu.com/stop/t0k3n");
    const turn = noticeMail({ kind: "your-turn", gameId: "g", stone: "white", memberId: "m" }, "kuro@example.test", null, STOP);
    expect(turn.text).toContain("To stop emails telling you it is your turn, or any email from Itsutsu:\nhttps://itsutsu.com/stop/t0k3n");
    // Unread, it still says how to stop it.
    expect(noticeMail(over("white"), "kuro@example.test", null, STOP).text).toContain(STOP);
  });

  it("says only what the event knows when the game could not be read, or is another game", () => {
    const unread = noticeMail(over("white"), "kuro@example.test", null, STOP);
    expect(unread.subject).toBe("Your game on Itsutsu has finished");
    expect(unread.text).toContain("Your game has finished, and you lost.");
    expect(unread.text).not.toContain("match/");
    const other = noticeMail(over("white"), "kuro@example.test", { ...reversi, gameId: "zzzz-zzzz" }, STOP);
    expect(other.subject).toBe("Your game on Itsutsu has finished");
  });

  it("names a seat nobody named by its colour, never with a blank", () => {
    const { subject } = gameOverWords({ ...reversi, names: { black: "Sakura Sample", white: "" } }, "black");
    expect(subject).toBe("You won at Reversi against White");
  });
});

describe("a game offer", () => {
  const offer = {
    kind: "offer", gameId: reversi.gameId, variant: reversi.variant, opponent: "Kuro Tanaka",
    stone: "black", memberId: "m", rematch: false,
  } as const;

  it("names the challenger and links to the board where the other player can answer", () => {
    const { text } = noticeMail(offer, "sakura@example.test", null, STOP);
    expect(text).toContain("Kuro T. invites you to play Reversi.");
    expect(text).not.toContain("A match of");
    expect(text).toContain("accept or decline");
    expect(text).toContain("https://itsutsu.com/games/reversi/match/k3m9-p2qx");
    expect(text).toContain(STOP);
  });

  it("says how many games a single answer covers", () => {
    const { text } = noticeMail({ ...offer, matchSize: 4 }, "a@example.test", null, STOP);
    expect(text).toContain("A match of 4 games: you take each colour in turn.");
  });

  it("distinguishes a rematch from a fork, including a fork at the opening", () => {
    expect(noticeMail({ ...offer, rematch: true }, "a@example.test", null, STOP).text).toContain("a rematch at Reversi");
    const forkId = "abcd-2345";
    const opening = noticeMail({ ...offer, forkId, forkMove: 0 }, "a@example.test", null, STOP);
    expect(opening.text).toContain("opening position");
    expect(opening.text).toContain("https://itsutsu.com/games/reversi/match/abcd-2345/0");
    const fork = noticeMail({ ...offer, forkId, forkMove: 4 }, "a@example.test", null, STOP);
    expect(fork.text).toContain("position after move 4");
    expect(fork.text).toContain("https://itsutsu.com/games/reversi/match/abcd-2345/4");
    expect(fork.text).toContain("https://itsutsu.com/games/reversi/match/k3m9-p2qx");
    expect(fork.text).toContain("decline without penalty");
  });
});

describe("the welcome", () => {
  const choices = { "your-turn": false, "game-over": false, offer: true, welcome: true };

  it("lists the waiting boards, the chosen mail, the settings and the reply address", () => {
    const waiting = [{ id: reversi.gameId, variant: reversi.variant }];
    const { text } = noticeMail({ kind: "welcome", memberId: "m", choices, waiting }, "a@example.test", null, STOP);
    expect(text).toContain("Reversi\nhttps://itsutsu.com/games/reversi/match/k3m9-p2qx");
    expect(text).toContain("You chose to receive emails about game offers.");
    expect(text).not.toContain("it is your turn");
    expect(text).toContain("https://itsutsu.com/me/settings");
    expect(text).toContain("hello@itsutsu.com");
    expect(text).toContain(STOP);
  });

  it("says when there are no games or further emails", () => {
    const event = { kind: "welcome", memberId: "m", choices: { ...choices, offer: false }, waiting: [] } as const;
    const { text } = noticeMail(event, "a@example.test", null, STOP);
    expect(text).toContain("No games are waiting");
    expect(text).toContain("only this welcome email");
  });
});

describe("how long a game took", () => {
  it("counts the moves always, and the time in the unit that reads", () => {
    expect(lengthWords(1, start, new Date(start.getTime() + 20_000))).toBe("It took 1 move in under a minute.");
    expect(lengthWords(23, start, new Date(start.getTime() + 25 * 60_000))).toBe("It took 23 moves in 25 minutes.");
    expect(lengthWords(40, start, new Date(start.getTime() + 60 * 60_000))).toBe("It took 40 moves over 1 hour.");
    expect(lengthWords(40, start, new Date(start.getTime() + 30 * 60 * 60_000))).toBe("It took 40 moves over 30 hours.");
    expect(lengthWords(90, start, new Date(start.getTime() + 9 * DAY))).toBe("It took 90 moves over 9 days.");
  });

  it("says no time where the game kept none, rather than a length nobody measured", () => {
    expect(lengthWords(12, start, null)).toBe("It took 12 moves.");
    expect(lengthWords(12, start, new Date(start.getTime() - 1000))).toBe("It took 12 moves.");
  });
});
