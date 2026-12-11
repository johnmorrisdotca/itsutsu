"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import type { HeaderCounts } from "@/lib/history/headerCounts";

import { MINE_KEY } from "@/components/mine/mine.constants";

/**
 * HANDS THE PAGE'S OWN COUNTS TO THE BADGE AND THE STRIP. Draws nothing: it
 * writes what the server worked out while rendering this page into the query
 * cache under the key both read (`MINE_KEY`), without asking the server again.
 * Every page view and every client-side navigation renders the header, so the
 * figures are as fresh as the page; a tab that comes back into focus still
 * asks the route through their shared query.
 */
export function HeaderCountsSeed({ counts }: { counts: HeaderCounts | null }) {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (counts === null) return;
    let current = true;
    void queryClient.cancelQueries({ queryKey: MINE_KEY, exact: true }).then(() => {
      if (current) queryClient.setQueryData(MINE_KEY, counts);
    });
    return () => { current = false; };
  }, [counts, queryClient]);
  return null;
}
