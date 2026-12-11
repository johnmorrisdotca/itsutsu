"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { pollEvery, pollInterval } from "@/components/live/pollCadence";
import { useBoardAwake } from "@/components/live/useBoardAwake";
import { pageIsVisible, usePageVisible } from "@/components/live/useLiveGame";
import type { OnlineTableView } from "@/lib/party/online/online.types";
import { tableWaits } from "@/lib/party/online/onlineSeats";
import type { LiveBoardIntervals } from "@/lib/site/site.types";

/**
 * KEEPING A TABLE CURRENT, at the live board's price and with the live
 * board's own parts: `pollInterval` and `pollEvery` decide the cadence,
 * `useBoardAwake` stops it after the idle window. A hidden tab does not poll
 * and catches up when shown again.
 *
 * What is the table's own is only whether to hurry — only while it waits on
 * somebody else who is here — and when to stop: once the table is over
 * (`tableWaits`); and the answer
 * the poll carries: the whole table when its version has moved, a 304 the
 * browser answers from its own copy when it has not.
 *
 * The page renders the table from the server snapshot while the query
 * checks for a newer version on mount.
 */
export function useOnlineTable(
  initial: OnlineTableView,
  intervals: LiveBoardIntervals,
): {
  view: OnlineTableView;
  updateTable: (next: OnlineTableView) => Promise<void>;
  refreshTable: () => Promise<void>;
  /** Waiting on somebody, and stopped asking for want of anything happening. */
  paused: boolean;
  resume: () => void;
  /** Whether the page asks at the fast cadence, because the seat it waits on is here. */
  hurrying: boolean;
  /** The cadence it asks at now, 0 when it does not. */
  every: number;
} {
  const queryClient = useQueryClient();
  const url = `/api/tables/${initial.id}`;
  const queryKey = useMemo(() => [url], [url]);
  const visible = usePageVisible();
  const refetch = useRef<() => void>(() => {});
  const onWake = useCallback(() => refetch.current(), []);
  const { awake, stir } = useBoardAwake(onWake);
  const ordinary = pollEvery(undefined, intervals.ordinaryMs);
  const fast = pollEvery(undefined, intervals.fastMs);

  const { data: view, refetch: fetchTable } = useQuery({
    queryKey,
    queryFn: async ({ signal }): Promise<OnlineTableView> => {
      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error("Could not read the table.");
      return response.json();
    },
    initialData: initial,
    staleTime: 2_000,
    refetchOnMount: "always",
    refetchInterval: (query) => {
      const { polling, otherHere } = tableWaits(query.state.data ?? initial);
      return pollInterval({ polling, awake, visible, otherHere, every: ordinary, fast });
    },
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: pageIsVisible,
  });

  useEffect(() => {
    refetch.current = () => void fetchTable({ cancelRefetch: false });
  }, [fetchTable]);

  const refreshTable = useCallback(
    () => queryClient.invalidateQueries({ queryKey, exact: true }),
    [queryClient, queryKey],
  );
  const updateTable = useCallback(async (next: OnlineTableView) => {
    await queryClient.cancelQueries({ queryKey, exact: true });
    queryClient.setQueryData<OnlineTableView>(queryKey, (before) =>
      before && before.version > next.version ? before : next,
    );
  }, [queryClient, queryKey]);
  // Anything happening at the table — a move, a seat taken or left — keeps the page awake.
  useEffect(() => {
    stir();
  }, [view.version, stir]);

  const { polling, otherHere } = tableWaits(view);
  const every = pollInterval({ polling, awake, visible, otherHere, every: ordinary, fast });
  return { view, updateTable, refreshTable, paused: polling && !awake, resume: stir, hurrying: every > 0 && otherHere, every };
}
