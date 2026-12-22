"use client";

import { useQuery } from "@tanstack/react-query";

import { PANEL_CLASS } from "@/components/ui/ui.constants";
import type { GameDetail } from "@/lib/history/gameHistory.types";

import { LiveMoves } from "./LiveMoves";
import { VisualMoves } from "./VisualMoves";

/**
 * The live game's moves, in the panel beside the board. The owner, 2026-09-23:
 * "Why is Moves list below in a space when RHS has space for it?"
 *
 * The side column is drawn by the page, not by the board, so it reads the game
 * from the cache the board keeps: the same key `useLiveGame` polls, with no
 * fetcher of its own. It never asks the site for anything — every move the
 * board hears of, from either side, reaches this list through that one cache.
 */
export function LiveMovesPanel({ initial }: { initial: GameDetail }) {
  const { data } = useQuery<GameDetail>({ queryKey: [`/api/games/${initial.id}`], enabled: false });
  return (
    <div className={`${PANEL_CLASS} flex flex-col gap-2`} data-testid="live-moves-panel">
      <LiveMoves detail={data ?? initial} />
      {/* And every position so far as one picture, in a window on demand — see `VisualMoves`. */}
      <VisualMoves detail={data ?? initial} />
    </div>
  );
}
