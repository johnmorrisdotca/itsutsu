"use client";

import Link from "@/components/ui/Link";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { gameCopy } from "@/components/game/game.constants";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { MINE_PATH } from "@/components/mine/mine.constants";
import type { Asking } from "@/components/ui/ui.types";
import { botInSeat } from "@/lib/bots/bots";
import type { Stone } from "@/lib/gomoku/gomoku.types";
import { replayGame } from "@/lib/gomoku/replay";
import { matchPath } from "@/lib/gomoku/slugs";
import type { GameDetail } from "@/lib/history/gameHistory.types";
import type { MyGame } from "@/lib/history/myGames";
import { advancesAfterMove, carriesOnwardFrom, nextWaiting } from "@/lib/history/nextGame";
import { AFTER_MOVE, type AfterMove } from "@/lib/preferences/turnFlow";
import { advanceHold, NOTHING_HELD, type AdvanceHold } from "./advanceHold";

/**
 * After a move, on to the next game that is waiting.
 *
 * The owner, playing a dozen correspondence games at once: "IYT does this — you
 * play your move, then the next game opens up... We do not. Not very good
 * discoverability." The count beside Play was the only signal, and a count
 * asks the reader to go looking. Being carried along is what makes a dozen
 * games playable in one sitting rather than a list to work through by hand.
 *
 * It reads the queue the badge already reads, so nothing new is asked of the
 * server: which games are waiting on somebody is a question the site answers
 * on every page already, and the rule for which one is next is in
 * `nextGame.ts`, tested without a database.
 *
 * WHEN THERE IS NOWHERE TO GO, IT SAYS SO. Landing a player on a blank page,
 * or back on the board they have just moved on, is worse than not moving them
 * at all — so the answer to "nothing is waiting" is a line saying exactly
 * that, with the way to their own games under it, and the board they are
 * already looking at left alone.
 *
 * AND NOT WHILE SOMETHING IS BEING ASKED. The advance lands a moment after the
 * move — a POST, a redraw, a read of the queue — so a player who plays a stone
 * and reaches for Resign or Cancel opens the confirm inside that moment, and
 * was then shown the question taken away along with the board it was about.
 * `whileAsking` is how a question says it is up; the rule for what a held
 * advance does next is `advanceHold.ts` beside this file, tested on its own.
 */
/**
 * A move that ended a turn, kept while a question stands over the board. The
 * seat comes along because the board it was played on is what decides whether
 * there is anywhere to go, and it is answered before anything is held.
 */
type Onward = { after: GameDetail; seat: Stone };

export function useAdvanceToNextGame(afterMove: AfterMove = AFTER_MOVE.nextWaiting) {
  const GAME_COPY = gameCopy(usePageTranslations());
  const router = useRouter();
  const queryClient = useQueryClient();
  const [nowhereToGo, setNowhereToGo] = useState(false);
  /**
   * A ref rather than state, because nothing is drawn from it and a move has to
   * read the hold as it stands: a callback closed over a render's copy would
   * decide with the value from before the question opened.
   */
  const hold = useRef<AdvanceHold<Onward>>(NOTHING_HELD);

  /**
   * The queue half — where to go — asked at the moment of going rather than at
   * the moment of the move, so an advance that waited on a question reads a
   * fresh queue when it is finally let through.
   */
  const carryOn = useCallback(
    async ({ after }: Onward) => {
      /*
       * Straight to your games, where that is the answer: the destination
       * GoldToken calls "Save and return to my Gamesheet". Answered BEFORE the
       * queue is read, because the page being asked for is the queue — reading
       * it here would be a function call paid for to decide nothing.
       */
      if (afterMove === AFTER_MOVE.myGames) {
        router.push("/play");
        return;
      }

      // A queue that cannot be read is not an empty queue: say nothing and
      // leave them where they are, rather than reporting "nothing is waiting"
      // on the strength of a failed request.
      const queue = await queryClient.fetchQuery({
        queryKey: [MINE_PATH, "queue"],
        queryFn: async ({ signal }): Promise<{ groups?: { yourMove?: MyGame[] } } | null> => {
          const response = await fetch(MINE_PATH, { signal });
          return response.ok ? response.json() : null;
        },
        staleTime: 0,
        retry: false,
        networkMode: "always",
      });
      if (queue === null) return;

      /*
       * The same game only, where that is the answer — Pente to Pente, not
       * Pente to Halma. A session of a dozen boards is bearable with one set
       * of rules in your head at a time.
       *
       * AND NOTHING IS SILENTLY SUBSTITUTED when no other game of it is
       * waiting: the answer is "nothing is waiting", the same line as an empty
       * queue, rather than being dropped onto a different game than the one
       * asked for. Somebody who chose this asked to stay within one game.
       */
      const sameAs = afterMove === AFTER_MOVE.sameGame ? after.variant : undefined;
      const next = nextWaiting(queue.groups?.yourMove ?? [], after.id, sameAs);
      if (next === null) {
        setNowhereToGo(true);
        return;
      }
      router.push(matchPath(next.game.variant, next.game.id));
    },
    [router, afterMove, queryClient],
  );

  /**
   * Called with the server's answer to the move just played. The board is the
   * authority on whether the turn actually ended; the queue is the authority
   * on where to go next.
   */
  const advance = useCallback(
    async (after: GameDetail, seat: Stone | null) => {
      setNowhereToGo(false);
      if (seat === null || !advancesAfterMove(afterMove)) return;

      const state = replayGame(after);
      if (!carriesOnwardFrom(state.status, state.toPlay, seat, botInSeat(after, state.toPlay) !== null)) return;

      const step = advanceHold(hold.current, { kind: "move", move: { after, seat } });
      hold.current = step.hold;
      if (step.now !== null) await carryOn(step.now);
    },
    [carryOn, afterMove],
  );

  /**
   * What a question standing over the board does to the advance: nothing moves
   * while one is up, a dismissal lets the move's advance through, and an answer
   * voids it — the act being confirmed ends the game, and the ending decides
   * for itself where somebody should be looking.
   *
   * Shaped to be handed straight to a `ConfirmButton`'s `onAsking`.
   */
  const whileAsking = useCallback(
    (asking: Asking) => {
      const step = advanceHold(hold.current, { kind: asking });
      hold.current = step.hold;
      if (step.now !== null) void carryOn(step.now);
    },
    [carryOn],
  );

  const notice = nowhereToGo ? (
    <p className="text-xs text-muted" data-testid="nothing-waiting">
      {GAME_COPY.nothingWaiting}{" "}
      <Link href="/play" className="underline underline-offset-4">
        {GAME_COPY.yourGames}
      </Link>
    </p>
  ) : null;

  return { advance, notice, whileAsking };
}
