import { describe, expect, it } from "vitest";

import { NO_HANDICAP, NO_HEAD_START, STONES } from "@/lib/gomoku/gomoku.constants";

import { ratedAtCreation } from "./ratedAtCreation";

/** Nothing said by anybody: the shape a posted seat and a challenge send. */
const silence = { requested: undefined, carried: undefined, hotSeat: false, handicap: NO_HANDICAP, headStart: NO_HEAD_START };

describe("ratedAtCreation", () => {
  it("takes silence as yes, which is what a posted seat has always meant", () => {
    // `StartGame` and `ChallengeButton` send neither field. Both must go on
    // making rated games exactly as they always have.
    expect(ratedAtCreation(silence)).toBe(true);
  });

  it("honours a request either way", () => {
    expect(ratedAtCreation({ ...silence, requested: true })).toBe(true);
    expect(ratedAtCreation({ ...silence, requested: false })).toBe(false);
  });

  it("lets the game this one came out of speak over the request", () => {
    // A rematch is the same game: what it carries wins. A fork whose caller
    // settled the pace arrives with nothing carried, so it never reaches here.
    expect(ratedAtCreation({ ...silence, requested: true, carried: false })).toBe(false);
    expect(ratedAtCreation({ ...silence, requested: false, carried: true })).toBe(true);
  });

  /*
   * THE CLAUSE THE TWELVE PRODUCTION ROWS BOUGHT.
   *
   * A hot-seat game can never move a rating at any point in its life — every
   * write path checks `isHotSeat` before `recordResult`, and a game's two
   * tokens are written once and never rewritten. So `rated: true` on one is
   * not a preference, it is a claim that cannot come true, and nothing may
   * set it: not the caller, not the game it was forked out of.
   */
  it("refuses a rating for a game at one screen, whoever asks", () => {
    expect(ratedAtCreation({ ...silence, hotSeat: true })).toBe(false);
    expect(ratedAtCreation({ ...silence, requested: true, hotSeat: true })).toBe(false);
    expect(ratedAtCreation({ ...silence, carried: true, hotSeat: true })).toBe(false);
    expect(ratedAtCreation({ ...silence, requested: true, carried: true, hotSeat: true })).toBe(false);
  });

  /*
   * AND FOR A GAME WITH A HANDICAP, FOR THE SAME REASON. The owner, asked whether a
   * handicap game should move both players' ratings: "Fine don't". Stored rated,
   * it would be listed among the games a ladder's count links to, a count it is
   * never in.
   */
  it("refuses a rating for a game with a handicap on either colour, whoever asks", () => {
    const onBlack = { ...NO_HANDICAP, stone: STONES.black, doubleThree: true };
    const onWhite = { ...NO_HANDICAP, stone: STONES.white };
    expect(ratedAtCreation({ ...silence, handicap: onBlack })).toBe(false);
    expect(ratedAtCreation({ ...silence, requested: true, handicap: onBlack })).toBe(false);
    expect(ratedAtCreation({ ...silence, carried: true, handicap: onWhite })).toBe(false);
  });

  it("tells 'nobody said' apart from 'somebody said no', in both sources", () => {
    // The distinction the whole signature exists for: an absent `rated`
    // becoming a rated game is the original fault, and a boolean that means
    // both "no" and "nothing said" is how it happened.
    expect(ratedAtCreation({ ...silence, carried: false })).toBe(false);
    expect(ratedAtCreation({ ...silence, requested: false })).toBe(false);
    expect(ratedAtCreation({ ...silence })).toBe(true);
  });
});
