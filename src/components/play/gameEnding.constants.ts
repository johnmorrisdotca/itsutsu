import type { Say } from "@/lib/i18n/messages.types";

/**
 * THE WORDS FOR ENDING A GAME AND STARTING ANOTHER, one set for every kind of
 * play (`docs/plans/game-controls/README.md`).
 *
 * - **Resign** ends a game against somebody or something that can win it: the
 *   other side wins.
 * - **Give up** ends a game played alone (a puzzle, patience): there is no
 *   other side, so it ends unsolved.
 * - **New game** starts another. Where it would throw the game in progress
 *   away it asks first, and the question says what is lost; where the game
 *   in progress is kept (a puzzle's run, a game between members) it says so
 *   and asks nothing.
 * - **Continue** takes the game in progress up again; **Resume** is only for
 *   un-pausing a clock.
 */
export const gameEndingCopy = (say: Say) => ({
  resign: say("ending.resign"),
  resignAsk: say("ending.resignAsk"),
  /** At a table round one device the player to move resigns: the other seat wins at two, and the table ends with nobody the winner at more. */
  resignFor: (name: string, seats: number) => say(seats === 2 ? "ending.resignForTwo" : "ending.resignForMany", { name }),
  resigned: (name: string) => say("ending.resigned", { name }),
  /** How a table ended by a resignation reads where its result goes. */
  resignedResult: (name: string, winners: readonly string[]) =>
    winners.length === 0 ? say("ending.resignedNobody", { name }) : say("ending.resignedWinners", { name, winners: say.list(winners) }),
  giveUp: say("ending.giveUp"),
  giveUpAsk: say("ending.giveUpAsk"),
  newGame: say("ending.newGame"),
  newGameAsk: say("ending.newGameAsk"),
  newGameYes: say("ending.newGameYes"),
  keepPlaying: say("ending.keepPlaying"),
  /** On the link to the set-up screen from a game that stays kept where it is. */
  newGameKeeps: say("ending.newGameKeeps"),
  /** On a front door, beside Continue. */
  continue: say("ending.continue"),
  continueTo: (what: string) => say("ending.continueTo", { what }),
  /** Under New game on a front door, where the game in progress would be ended. */
  doorEnds: say("ending.doorEnds"),
  /** Under New game on a front door, where the game in progress is kept. */
  doorKeeps: say("ending.doorKeeps"),
  /** Under a live game's Continue, naming the member's other games of it, which wait in My games. */
  othersGoing: (others: number, more: boolean, game: string) =>
    say("ending.othersGoing", { quantity: more ? others + 1 : others, others: say.number(others), plus: more ? "+" : "", game }),
  doorAsk: say("ending.doorAsk"),
  doorKeep: say("ending.doorKeep"),
});

/** The same words in English, for the tables that have not been given a speaker yet. */

/** The two ways a game ends from inside it. */
export const ENDINGS = { resign: "resign", giveUp: "giveUp" } as const;
export type Ending = (typeof ENDINGS)[keyof typeof ENDINGS];
