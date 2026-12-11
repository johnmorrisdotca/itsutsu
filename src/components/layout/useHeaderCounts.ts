"use client";

import { useQuery } from "@tanstack/react-query";

import { MINE_KEY, MINE_PATH } from "@/components/mine/mine.constants";
import type { HeaderCounts } from "@/lib/history/headerCounts";

/** All three readouts watch the server's seed and share one request on focus. */
export function useHeaderCounts(): HeaderCounts | null | undefined {
  const { data, dataUpdatedAt } = useQuery({
    queryKey: MINE_KEY,
    queryFn: async ({ signal }): Promise<HeaderCounts | null> => {
      const response = await fetch(MINE_PATH, { signal });
      return response.ok ? response.json() : null;
    },
    initialData: null,
    // A missing seed leaves the readouts blank until focus supplies an answer.
    initialDataUpdatedAt: 0,
    refetchOnMount: false,
    refetchOnWindowFocus: true,
    staleTime: 2_000,
  });
  return dataUpdatedAt === 0 ? undefined : data;
}
