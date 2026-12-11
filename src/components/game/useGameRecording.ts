"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { keepaliveFetch } from "@/lib/api/keepaliveFetch";

import { GAME_STATUS, SEATS, STONES } from "@/lib/gomoku/gomoku.constants";
import { hasHeadStart } from "@/lib/gomoku/rules/headStart";
import type { GameHistoryPage } from "@/lib/history/gameHistory.types";
import { winStreak } from "@/lib/history/streaks";
import type { WinStreaks } from "./GameReviewPanel";
import type { GameSession } from "./game.types";

/** How far back the record is read when counting a run of wins. */
const STREAK_WINDOW = 25;

const NO_STREAKS: WinStreaks = { one: null, two: null };

/**
 * A seat's run of consecutive wins, read back from the record it was just
 * filed in. Anonymous seats have no record to read, so they stay unknown.
 */
async function fetchStreak(name: string, signal: AbortSignal): Promise<number | null> {
  if (name === "") return null;
  const query = new URLSearchParams({
    player: name,
    sort: "played",
    order: "desc",
    limit: String(STREAK_WINDOW),
  });
  const response = await fetch(`/api/games?${query}`, { signal });
  if (!response.ok) return null;
  const page = (await response.json()) as GameHistoryPage;
  /*
   * By name, because a browser is never told its own member id —
   * `/api/session` hands back an address and a display name and nothing else.
   * `streaks.ts` prefers an id where it is given one and matches both the
   * shown name and the name a seat was played under where it is not, so a
   * player who renamed still gets their whole run here.
   */
  return winStreak(page.items, { name });
}

/**
 * Records a game to the history API the moment it finishes.
 *
 * A game is written once. The guard is the move list rather than a flag, so
 * taking a move back and playing on records the new ending too, while
 * re-rendering the same finished position does not write it twice.
 */
export function useGameRecording(
  session: GameSession,
  /** A match the server keeps: filed there, so only the streaks are read, once it has caught up. */
  kept: { active: boolean; synced: boolean } = { active: false, synced: false },
): WinStreaks {
  const recorded = useRef(new Set<string>());
  const [filed, setFiled] = useState<ReadonlySet<string>>(() => new Set());
  const { state, names } = session;
  const moves = state.moves
    .map((move) => `${move.row},${move.col},${move.stone}`)
    .join("|");
  const signature = `${state.settings.variant}:${state.settings.seed}:${moves}`;
  const finished = state.status === GAME_STATUS.won || state.status === GAME_STATUS.draw;
  const ready = finished && (kept.active ? kept.synced : filed.has(signature));
  const oneName = names[SEATS.one].trim();
  const twoName = names[SEATS.two].trim();

  // Wait for the finished position to reach the record before reading the streaks.
  const { data: streaks } = useQuery({
    queryKey: ["/api/games", "streaks", signature, oneName, twoName],
    enabled: ready,
    queryFn: async ({ signal }): Promise<WinStreaks> => {
      const one = fetchStreak(oneName, signal);
      const [first, second] = await Promise.all([one, oneName === twoName ? one : fetchStreak(twoName, signal)]);
      return { one: first, two: second };
    },
    staleTime: 0,
    refetchOnReconnect: false,
    retry: false,
  });

  useEffect(() => {
    if (!finished || kept.active || recorded.current.has(signature)) return;
    recorded.current.add(signature);

    const nameFor = (stone: "black" | "white") => names[state.seats[stone]].trim();
    const body = {
      blackName: nameFor(STONES.black),
      whiteName: nameFor(STONES.white),
      size: state.settings.size,
      winLength: state.settings.winLength,
      variant: state.settings.variant,
      obstacles: state.settings.obstacles,
      opening: state.settings.opening,
      handicap: state.settings.handicap.stone === null ? null : state.settings.handicap,
      headStart: hasHeadStart(state.settings) ? state.settings.headStart : null,
      seed: state.settings.seed,
      opener: state.opener,
      result: state.winner ?? "draw",
      winner: state.winner,
      moves: state.moves.map((move) => ({
        row: move.row,
        col: move.col,
        stone: move.stone,
        kind: move.kind,
        from: move.from,
        twist: move.twist,
        cells: move.cells,
      })),
    };

    /*
     * Filed with keepalive, so a player who leaves the moment the game ends —
     * another address, the tab closed — still has it filed: the request is the
     * browser's, not the page's. A long game's move list can outgrow what a
     * browser will carry that way, and then it goes as an ordinary post, as it
     * always did. See `keepaliveFetch`.
     */
    void keepaliveFetch("/api/games", "POST", body)
      .then((response) => {
        if (!response.ok) throw new Error("not recorded");
        setFiled((previous) => new Set(previous).add(signature));
      })
      .catch(() => {
        // A game that could not be filed is not a reason to interrupt play.
        recorded.current.delete(signature);
      });
  }, [finished, kept.active, names, signature, state]);

  return ready ? streaks ?? NO_STREAKS : NO_STREAKS;
}
